#!/usr/bin/env node

const { program } = require('commander');
const { spawn, exec } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');

// PID 文件路径
const PID_FILE = path.join(os.tmpdir(), 'algorithm-magician.pid');
const LOG_FILE = path.join(os.tmpdir(), 'algorithm-magician.log');

// 项目根目录（bin 的上级目录）
const PROJECT_ROOT = path.resolve(__dirname, '..');

/**
 * 启动程序
 */
function startProgram(defaultWatchPath) {
  // 检查是否已经在运行
  if (isRunning()) {
    console.log('⚠️  算法魔术师已在运行中');
    console.log('💡 使用 "am status" 查看状态，或使用 "am kill" 停止程序');
    return;
  }

  const config = require(path.join(process.cwd(), '.magician.config.js'));
  const watchPath = defaultWatchPath || config.watchPath;


  console.log('🎩 算法魔术师 - Algorithm Magician');
  console.log('');
  console.log('🚀 正在启动...');
  console.log(`📁 监控路径: ${watchPath}`);
  console.log(`📍 工作目录: ${process.cwd()}`);
  console.log('');
  // 启动子进程
  // 策略：
  // 1. 使用绝对路径运行项目的 index.js
  // 2. 工作目录设为用户当前目录，这样能读取用户当前目录的 .magician.config.js
  // 3. 通过环境变量告诉子进程项目根目录在哪里
  const indexPath = path.join(PROJECT_ROOT, 'index.js');
  const env = {
    ...process.env,
    MAGICIAN_PROJECT_ROOT: PROJECT_ROOT // 传递项目根目录
  };

  const child = spawn('node', [indexPath, '--watch', watchPath], {
    cwd: process.cwd(), // 使用用户当前目录作为工作目录
    detached: true,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: env
  });

  // 保存 PID 和工作目录信息
  const pidInfo = {
    pid: child.pid,
    cwd: process.cwd(),
    watchPath: watchPath,
    startTime: new Date().toISOString()
  };
  fs.writeFileSync(PID_FILE, JSON.stringify(pidInfo, null, 2));

  // 将输出重定向到日志文件
  const logStream = fs.createWriteStream(LOG_FILE, { flags: 'a' });
  logStream.write(`\n\n========== 启动时间: ${new Date().toISOString()} ==========\n`);
  logStream.write(`工作目录: ${process.cwd()}\n`);
  logStream.write(`监控路径: ${watchPath}\n`);
  logStream.write(`=====================================\n\n`);
  child.stdout.pipe(logStream);
  child.stderr.pipe(logStream);

  // 让子进程独立运行
  child.unref();

  console.log('✅ 启动成功！');
  console.log(`📝 日志文件: ${LOG_FILE}`);
  console.log('');
  console.log('💡 使用以下命令管理程序：');
  console.log('   am status  - 查看运行状态');
  console.log('   am kill    - 停止程序');
  console.log('');
}

/**
 * 查看运行状态
 */
function checkStatus() {
  if (!fs.existsSync(PID_FILE)) {
    console.log('❌ 算法魔术师未运行');
    return;
  }

  try {
    const pidInfo = JSON.parse(fs.readFileSync(PID_FILE, 'utf-8'));
    const pid = pidInfo.pid;

    try {
      // 检查进程是否存在（发送信号 0 不会杀死进程）
      process.kill(pid, 0);
      console.log('✅ 算法魔术师正在运行');
      console.log(`   进程 ID: ${pid}`);
      console.log(`   工作目录: ${pidInfo.cwd}`);
      console.log(`   监控路径: ${pidInfo.watchPath}`);
      console.log(`   启动时间: ${new Date(pidInfo.startTime).toLocaleString('zh-CN')}`);
      console.log(`   日志文件: ${LOG_FILE}`);
      console.log('');
      console.log('💡 使用 "am kill" 停止程序');
    } catch (e) {
      // 进程不存在
      fs.unlinkSync(PID_FILE);
      console.log('❌ 算法魔术师未运行（PID 文件已清理）');
    }
  } catch (e) {
    // 兼容旧版本的 PID 文件格式（纯数字）
    try {
      const pid = parseInt(fs.readFileSync(PID_FILE, 'utf-8'));
      process.kill(pid, 0);
      console.log('✅ 算法魔术师正在运行');
      console.log(`   进程 ID: ${pid}`);
      console.log(`   日志文件: ${LOG_FILE}`);
      console.log('');
      console.log('💡 使用 "am kill" 停止程序');
    } catch (e) {
      fs.unlinkSync(PID_FILE);
      console.log('❌ 算法魔术师未运行（PID 文件已清理）');
    }
  }
}

/**
 * 停止程序
 */
function killProgram() {
  if (!fs.existsSync(PID_FILE)) {
    console.log('⚠️  算法魔术师未运行');
    return;
  }

  let pid;
  try {
    const pidInfo = JSON.parse(fs.readFileSync(PID_FILE, 'utf-8'));
    pid = pidInfo.pid;
  } catch (e) {
    // 兼容旧版本格式
    pid = parseInt(fs.readFileSync(PID_FILE, 'utf-8'));
  }

  try {
    // 尝试优雅地停止进程
    process.kill(pid, 'SIGTERM');
    
    // 等待一小段时间后检查
    setTimeout(() => {
      try {
        process.kill(pid, 0);
        // 如果进程还在，强制杀死
        process.kill(pid, 'SIGKILL');
      } catch (e) {
        // 进程已经停止
      }
      
      // 清理 PID 文件
      if (fs.existsSync(PID_FILE)) {
        fs.unlinkSync(PID_FILE);
      }
      
      console.log('✅ 算法魔术师已停止');
    }, 1000);
    
  } catch (e) {
    // 进程不存在
    fs.unlinkSync(PID_FILE);
    console.log('⚠️  进程已不存在（PID 文件已清理）');
  }
}

/**
 * 检查程序是否正在运行
 */
function isRunning() {
  if (!fs.existsSync(PID_FILE)) {
    return false;
  }

  let pid;
  try {
    const pidInfo = JSON.parse(fs.readFileSync(PID_FILE, 'utf-8'));
    pid = pidInfo.pid;
  } catch (e) {
    // 兼容旧版本格式
    try {
      pid = parseInt(fs.readFileSync(PID_FILE, 'utf-8'));
    } catch (e) {
      fs.unlinkSync(PID_FILE);
      return false;
    }
  }

  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    // 进程不存在，清理 PID 文件
    fs.unlinkSync(PID_FILE);
    return false;
  }
}

// 配置命令行程序
program
  .name('am')
  .description('算法魔术师 - 自动解答算法题的工具')
  .version('1.1.0');

// start 命令
program
  .command('start')
  .description('启动算法魔术师')
  .argument('[path]', '监控的文件夹路径', '')
  .action((watchPath) => {
    startProgram(watchPath);
  });

// status 命令
program
  .command('status')
  .description('查看运行状态')
  .action(() => {
    checkStatus();
  });

// kill 命令
program
  .command('kill')
  .description('停止算法魔术师')
  .action(() => {
    killProgram();
  });

// 解析命令行参数
program.parse();
