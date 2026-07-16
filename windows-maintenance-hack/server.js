const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { exec } = require('child_process');
const path = require('path');

const app = express();
const PORT = 3000;

const PASSWORD = '311211';

app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// Middleware de autenticação
app.use((req, res, next) => {
    if (req.path === '/login' || req.path === '/') {
        next();
    } else {
        const authHeader = req.headers.authorization;
        if (authHeader === PASSWORD) {
            next();
        } else {
            res.status(401).json({ error: 'Não autorizado' });
        }
    }
});

// Rota de login
app.post('/login', (req, res) => {
    const { password } = req.body;
    if (password === PASSWORD) {
        res.json({ success: true, token: PASSWORD });
    } else {
        res.json({ success: false, error: 'Senha incorreta' });
    }
});

// Executar comando do Windows
app.post('/execute', (req, res) => {
    const { command } = req.body;
    
    exec(command, { shell: 'powershell' }, (error, stdout, stderr) => {
        if (error) {
            res.json({ success: false, error: error.message, stderr });
        } else {
            res.json({ success: true, output: stdout, stderr });
        }
    });
});

// Executar comando com permissão de administrador
app.post('/execute-admin', (req, res) => {
    const { command } = req.body;
    
    exec(`powershell -Command "Start-Process powershell -Verb RunAs -ArgumentList '-Command', '${command}'"`, 
        (error, stdout, stderr) => {
        if (error) {
            res.json({ success: false, error: error.message, stderr });
        } else {
            res.json({ success: true, output: stdout, stderr });
        }
    });
});

// Obter informações do sistema
app.get('/system-info', (req, res) => {
    exec('systeminfo', { shell: 'powershell' }, (error, stdout, stderr) => {
        if (error) {
            res.json({ success: false, error: error.message });
        } else {
            res.json({ success: true, data: stdout });
        }
    });
});

// Verificar processos
app.get('/processes', (req, res) => {
    exec('tasklist', { shell: 'powershell' }, (error, stdout, stderr) => {
        if (error) {
            res.json({ success: false, error: error.message });
        } else {
            res.json({ success: true, data: stdout });
        }
    });
});

// Verificar uso de memória
app.get('/memory', (req, res) => {
    exec('wmic OS get FreePhysicalMemory,TotalVisibleMemorySize', { shell: 'powershell' }, 
        (error, stdout, stderr) => {
        if (error) {
            res.json({ success: false, error: error.message });
        } else {
            res.json({ success: true, data: stdout });
        }
    });
});

// Verificar espaço em disco
app.get('/disk', (req, res) => {
    exec('wmic logicaldisk get caption,freespace,size', { shell: 'powershell' }, 
        (error, stdout, stderr) => {
        if (error) {
            res.json({ success: false, error: error.message });
        } else {
            res.json({ success: true, data: stdout });
        }
    });
});

// Verificar programas de inicialização
app.get('/startup', (req, res) => {
    exec('wmic startup get caption,command', { shell: 'powershell' }, 
        (error, stdout, stderr) => {
        if (error) {
            res.json({ success: false, error: error.message });
        } else {
            res.json({ success: true, data: stdout });
        }
    });
});

// Verificar drivers
app.get('/drivers', (req, res) => {
    exec('driverquery', { shell: 'powershell' }, (error, stdout, stderr) => {
        if (error) {
            res.json({ success: false, error: error.message });
        } else {
            res.json({ success: true, data: stdout });
        }
    });
});

// Verificar rede
app.get('/network', (req, res) => {
    exec('ipconfig /all', { shell: 'powershell' }, (error, stdout, stderr) => {
        if (error) {
            res.json({ success: false, error: error.message });
        } else {
            res.json({ success: true, data: stdout });
        }
    });
});

// Verificar conexões
app.get('/connections', (req, res) => {
    exec('netstat -ano', { shell: 'powershell' }, (error, stdout, stderr) => {
        if (error) {
            res.json({ success: false, error: error.message });
        } else {
            res.json({ success: true, data: stdout });
        }
    });
});

app.listen(PORT, () => {
    console.log(`🔥 HACK Windows Maintenance Tool rodando em http://localhost:${PORT}`);
    console.log(`🔐 Senha de acesso: ${PASSWORD}`);
});
