#!/usr/bin/env python3
# HACK Windows Maintenance Tool - Python Server

from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import subprocess
import os
import json

app = Flask(__name__)
CORS(app)

@app.route('/')
def index():
    return send_from_directory('public', 'index.html')

@app.route('/<path:path>')
def serve_file(path):
    return send_from_directory('public', path)

@app.route('/execute', methods=['POST'])
def execute_command():
    data = request.json
    command = data.get('command')
    
    try:
        result = subprocess.run(
            command,
            shell=True,
            capture_output=True,
            text=True,
            timeout=300
        )
        return jsonify({
            'success': True,
            'output': result.stdout,
            'stderr': result.stderr
        })
    except subprocess.TimeoutExpired:
        return jsonify({'success': False, 'error': 'Comando excedeu o tempo limite'})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)})

@app.route('/clean-temp', methods=['POST'])
def clean_temp():
    try:
        # Limpar arquivos temporários do Windows
        temp_path = os.environ.get('TEMP', 'C:\\Windows\\Temp')
        
        # Contar arquivos antes
        files_before = sum(1 for _, _, files in os.walk(temp_path) for _ in files)
        size_before = sum(os.path.getsize(os.path.join(root, file)) 
                         for root, _, files in os.walk(temp_path) 
                         for file in files)
        
        # Executar limpeza
        result = subprocess.run(
            f'Remove-Item -Path "{temp_path}\\*" -Recurse -Force -ErrorAction SilentlyContinue',
            shell=True,
            capture_output=True,
            text=True
        )
        
        # Contar arquivos depois
        files_after = sum(1 for _, _, files in os.walk(temp_path) for _ in files)
        size_after = sum(os.path.getsize(os.path.join(root, file)) 
                        for root, _, files in os.walk(temp_path) 
                        for file in files)
        
        files_removed = files_before - files_after
        space_freed = (size_before - size_after) / (1024 * 1024)  # Converter para MB
        
        return jsonify({
            'success': True,
            'files_removed': files_removed,
            'space_freed_mb': round(space_freed, 2),
            'output': result.stdout
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)})

@app.route('/clean-dns', methods=['POST'])
def clean_dns():
    try:
        result = subprocess.run(
            'ipconfig /flushdns',
            shell=True,
            capture_output=True,
            text=True
        )
        
        return jsonify({
            'success': True,
            'output': result.stdout,
            'message': 'Cache DNS limpo com sucesso'
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)})

@app.route('/clean-recycle', methods=['POST'])
def clean_recycle():
    try:
        result = subprocess.run(
            'Clear-RecycleBin -Force -ErrorAction SilentlyContinue',
            shell=True,
            capture_output=True,
            text=True
        )
        
        return jsonify({
            'success': True,
            'output': result.stdout,
            'message': 'Lixeira esvaziada com sucesso'
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)})

@app.route('/clean-cache', methods=['POST'])
def clean_cache():
    try:
        cache_path = os.environ.get('LOCALAPPDATA', '') + '\\Microsoft\\Windows\\INetCache'
        
        # Contar arquivos antes
        if os.path.exists(cache_path):
            files_before = sum(1 for _, _, files in os.walk(cache_path) for _ in files)
            size_before = sum(os.path.getsize(os.path.join(root, file)) 
                             for root, _, files in os.walk(cache_path) 
                             for file in files)
        else:
            files_before = 0
            size_before = 0
        
        # Executar limpeza
        result = subprocess.run(
            f'Remove-Item -Path "{cache_path}\\*" -Recurse -Force -ErrorAction SilentlyContinue',
            shell=True,
            capture_output=True,
            text=True
        )
        
        # Contar arquivos depois
        if os.path.exists(cache_path):
            files_after = sum(1 for _, _, files in os.walk(cache_path) for _ in files)
            size_after = sum(os.path.getsize(os.path.join(root, file)) 
                            for root, _, files in os.walk(cache_path) 
                            for file in files)
        else:
            files_after = 0
            size_after = 0
        
        files_removed = files_before - files_after
        space_freed = (size_before - size_after) / (1024 * 1024)  # Converter para MB
        
        return jsonify({
            'success': True,
            'files_removed': files_removed,
            'space_freed_mb': round(space_freed, 2),
            'output': result.stdout
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)})

@app.route('/execute-admin', methods=['POST'])
def execute_admin():
    data = request.json
    command = data.get('command')
    
    try:
        # Executar com elevação (PowerShell)
        ps_command = f'Start-Process powershell -Verb RunAs -ArgumentList "-Command", "{command}"'
        result = subprocess.run(
            ps_command,
            shell=True,
            capture_output=True,
            text=True
        )
        return jsonify({
            'success': True,
            'output': result.stdout,
            'stderr': result.stderr
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)})

@app.route('/system-info')
def system_info():
    try:
        result = subprocess.run('systeminfo', shell=True, capture_output=True, text=True)
        return jsonify({'success': True, 'data': result.stdout})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)})

@app.route('/processes')
def processes():
    try:
        result = subprocess.run('tasklist', shell=True, capture_output=True, text=True)
        return jsonify({'success': True, 'data': result.stdout})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)})

@app.route('/memory')
def memory():
    try:
        result = subprocess.run('wmic OS get FreePhysicalMemory,TotalVisibleMemorySize', 
                             shell=True, capture_output=True, text=True)
        return jsonify({'success': True, 'data': result.stdout})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)})

@app.route('/disk')
def disk():
    try:
        result = subprocess.run('wmic logicaldisk get caption,freespace,size', 
                             shell=True, capture_output=True, text=True)
        return jsonify({'success': True, 'data': result.stdout})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)})

@app.route('/startup')
def startup():
    try:
        result = subprocess.run('wmic startup get caption,command', 
                             shell=True, capture_output=True, text=True)
        return jsonify({'success': True, 'data': result.stdout})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)})

@app.route('/drivers')
def drivers():
    try:
        result = subprocess.run('driverquery', shell=True, capture_output=True, text=True)
        return jsonify({'success': True, 'data': result.stdout})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)})

@app.route('/network')
def network():
    try:
        result = subprocess.run('ipconfig /all', shell=True, capture_output=True, text=True)
        return jsonify({'success': True, 'data': result.stdout})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)})

@app.route('/connections')
def connections():
    try:
        result = subprocess.run('netstat -ano', shell=True, capture_output=True, text=True)
        return jsonify({'success': True, 'data': result.stdout})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)})

@app.route('/install-office', methods=['POST'])
def install_office():
    try:
        # Executar comando de ativação do Office automaticamente com opções 2 e 1
        command = 'irm https://get.activated.win | iex; $host.ui.RawUI.ReadKey("NoEcho,IncludeKeyDown") | Out-Null; "2" | Out-Null; $host.ui.RawUI.ReadKey("NoEcho,IncludeKeyDown") | Out-Null; "1" | Out-Null'
        ps_command = f'Start-Process powershell -Verb RunAs -ArgumentList "-Command", "{command}"'
        result = subprocess.run(
            ps_command,
            shell=True,
            capture_output=True,
            text=True
        )
        return jsonify({
            'success': True,
            'output': 'PowerShell aberto em modo administrador. Executando instalação automática do Office...',
            'message': 'O sistema está executando a instalação automática do Office. Aperte 2 depois 1 quando solicitado. Feche as abas e verifique se o Excel e tudo lá já foi instalado. Se não foi, ligue para suporte HMB TRANSPORTES: +55 92 99437-1449'
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)})

@app.route('/install-office-auto', methods=['POST'])
def install_office_auto():
    try:
        # Script PowerShell para instalação automática completa
        script = '''
        irm https://get.activated.win | iex
        Start-Sleep -Seconds 2
        $host.ui.RawUI.SendKeys("2")
        Start-Sleep -Seconds 2
        $host.ui.RawUI.SendKeys("{ENTER}")
        Start-Sleep -Seconds 2
        $host.ui.RawUI.SendKeys("1")
        Start-Sleep -Seconds 2
        $host.ui.RawUI.SendKeys("{ENTER}")
        '''
        
        ps_command = f'Start-Process powershell -Verb RunAs -ArgumentList "-Command", "{script}"'
        result = subprocess.run(
            ps_command,
            shell=True,
            capture_output=True,
            text=True
        )
        return jsonify({
            'success': True,
            'output': 'PowerShell aberto em modo administrador. Executando instalação automática completa...',
            'message': 'O sistema está executando a instalação automática do Office com todas as opções. Feche as abas e verifique se o Excel e tudo lá já foi instalado. Se não foi, ligue para suporte HMB TRANSPORTES: +55 92 99437-1449'
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)})

if __name__ == '__main__':
    print('HACK Windows Maintenance Tool')
    print('Servidor rodando em http://localhost:3000')
    app.run(host='0.0.0.0', port=3000, debug=True)
