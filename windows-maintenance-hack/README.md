# 🔥 HACK - Windows Maintenance Tool

Ferramenta profissional de manutenção e diagnóstico do Windows com visual estilo HACK.

## 🚀 Como Instalar e Rodar

### Pré-requisitos
- Python 3.7 ou superior
- Windows 10/11

### Instalação

1. **Instalar Python** (se não tiver):
   - Baixe em: https://www.python.org/downloads/
   - Marque "Add Python to PATH" durante a instalação

2. **Instalar dependências**:
   ```bash
   cd C:\Users\noteb\CascadeProjects\windows-maintenance-hack
   pip install -r requirements.txt
   ```

3. **Rodar o servidor**:
   ```bash
   python server.py
   ```

4. **Acessar o sistema**:
   - Abra o navegador: http://localhost:3000
   - Acesso direto - sem senha

## 📋 Funcionalidades

### 📊 Visão Geral
- Pontuação de desempenho 0-100
- Estatísticas em tempo real (RAM, Disco, CPU, Processos)
- Ações rápidas com um clique

### 🧠 Análise Inteligente
- Análise automática do sistema
- Identificação de problemas de lentidão:
  - Pouco espaço em disco
  - Muitos programas na inicialização
  - Alto uso de memória
  - Alto uso de CPU
  - Arquivos temporários acumulados
  - Cache grande
  - Problemas de disco
  - Serviços consumindo recursos
  - Atualizações pendentes
  - Arquivos corrompidos
- Recomendações automáticas
- Pontuação de desempenho

### 🚀 Otimização
- **Otimização Completa**: Executa todas as otimizações automaticamente
- **Otimizar Inicialização**: Gerencia programas que iniciam com Windows
- **Otimizar Serviços**: Desabilita serviços desnecessários
- **Modo de Desempenho**: Configura Windows para máximo desempenho

### 🧹 Limpeza
- **Arquivos Temporários**: Remove arquivos temporários do Windows
- **Lixeira**: Esvazia a lixeira do sistema
- **Cache do Windows**: Limpa cache do sistema e aplicativos
- **Cache DNS**: Limpa cache DNS para resolver problemas de rede

### 🔧 Reparos
- **Reparar Arquivos do Windows (SFC)**: Verifica e repara arquivos corrompidos
- **Reparar Imagem do Windows (DISM)**: Repara imagem do sistema
- **Verificar Integridade do Disco (CHKDSK)**: Verifica e repara erros no disco
- **Reparar Configurações de Rede**: Reinicia e reconfigura rede

### 🌐 Rede
- **Informações de Rede**: Mostra configurações detalhadas
- **Renovar IP**: Renova endereço IP
- **Testar Conexão**: Testa conectividade com internet
- **Conexões Ativas**: Mostra todas as conexões

### 🔍 Diagnóstico
- **Informações do Sistema**: Mostra informações completas
- **Processos Ativos**: Lista processos em execução
- **Uso de Memória**: Mostra uso detalhado da RAM
- **Espaço em Disco**: Mostra espaço livre/usado
- **Programas de Inicialização**: Lista programas de startup
- **Drivers Instalados**: Lista todos os drivers

### 📋 Logs
- Histórico de todas as operações
- Exportar logs para arquivo
- Limpar logs

## 🎨 Visual

- **Tema**: Estilo HACK com visual premium
- **Cores**: Preto, vermelho, azul
- **Fontes**: JetBrains Mono (código), Orbitron (títulos)
- **Efeitos**: Glitch, animações suaves, transições
- **Interface**: Cartões modernos, barras de progresso, logs em tempo real

## ⚠️ Aviso

Alguns comandos requerem permissão de administrador. Execute o servidor como administrador para todas as funcionalidades.

## 📝 Comandos Implementados

- `ipconfig /flushdns` - Limpar DNS
- `systeminfo` - Informações do sistema
- `sfc /scannow` - Verificar arquivos do Windows
- `DISM /Online /Cleanup-Image /RestoreHealth` - Reparar imagem do Windows
- `chkdsk C: /scan` - Verificar integridade do disco
- `tasklist` - Verificar processos ativos
- `wmic OS get FreePhysicalMemory,TotalVisibleMemorySize` - Verificar uso da memória
- `wmic logicaldisk get caption,freespace,size` - Verificar espaço em disco
- `wmic startup get caption,command` - Verificar programas de inicialização
- `cleanmgr` - Abrir limpeza de disco
- `dfrgui` - Abrir otimização de unidades
- `taskmgr` - Abrir Gerenciador de Tarefas
- `resmon` - Abrir Monitor de Recursos
- `perfmon` - Abrir Monitor de Desempenho
- `winver` - Verificar versão do Windows
- `driverquery` - Verificar drivers instalados
- `ipconfig /all` - Verificar adaptadores de rede
- `ipconfig /release` e `ipconfig /renew` - Renovar IP
- `ping google.com` - Verificar conexão
- `netstat -ano` - Verificar portas e conexões

## 🔒 Segurança

- Acesso local apenas
- Logs de todas as operações
- Execução segura de comandos

## 📞 Suporte

Para problemas ou dúvidas, verifique os logs no sistema.

---

**Desenvolvido com estilo HACK** 🔥
