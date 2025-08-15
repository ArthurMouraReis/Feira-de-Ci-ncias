// Sistema de Alertas
class AlertSystem {
  constructor() {
    this.alertas = []
    this.init()
  }

  init() {
    this.loadAlertas()
    this.setupEventListeners()
  }

  setupEventListeners() {
    const createAlertBtn = document.getElementById("createAlertBtn")
    const alertForm = document.getElementById("alertForm")

    if (createAlertBtn) {
      createAlertBtn.addEventListener("click", () => this.showCreateAlert())
    }

    if (alertForm) {
      alertForm.addEventListener("submit", (e) => this.handleCreateAlert(e))
    }
  }

  loadAlertas() {
    this.alertas = JSON.parse(localStorage.getItem("alertas")) || this.getDefaultAlertas()
    this.populatePluviometroSelect()
    this.renderActiveAlerts()
  }

  getDefaultAlertas() {
    const defaultAlertas = [
      {
        id: 1,
        titulo: "Precipitação Intensa - Criciúma",
        descricao: "Pluviômetro registrou 15mm em 1 hora",
        tipo: "warning",
        ativo: true,
        timestamp: new Date().toISOString(),
        pluviometroId: 1,
        threshold: 10.0,
        email: "admin@cemaden.gov.br",
      },
      {
        id: 2,
        titulo: "Sistema Offline - Joinville",
        descricao: "Pluviômetro sem comunicação há 2 horas",
        tipo: "error",
        ativo: true,
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        pluviometroId: 3,
        threshold: 0.0,
        email: "admin@cemaden.gov.br",
      },
      {
        id: 3,
        titulo: "Chuva Moderada - Florianópolis",
        descricao: "Precipitação de 8.3mm registrada",
        tipo: "info",
        ativo: false,
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        pluviometroId: 2,
        threshold: 5.0,
        email: "defesa@florianopolis.sc.gov.br",
      },
    ]

    localStorage.setItem("alertas", JSON.stringify(defaultAlertas))
    return defaultAlertas
  }

  populatePluviometroSelect() {
    const select = document.getElementById("alertPluviometro")
    if (!select) return

    const pluviometros = JSON.parse(localStorage.getItem("pluviometros")) || []

    select.innerHTML =
      '<option value="">Selecione um pluviômetro...</option>' +
      pluviometros.map((pluv) => `<option value="${pluv.id}">${pluv.nome} - ${pluv.cidade}</option>`).join("")
  }

  renderActiveAlerts() {
    const container = document.getElementById("activeAlerts")
    if (!container) return

    const activeAlerts = this.alertas.filter((a) => a.ativo)

    if (activeAlerts.length === 0) {
      container.innerHTML = '<p class="no-alerts">Nenhum alerta ativo no momento.</p>'
      return
    }

    container.innerHTML = activeAlerts
      .map(
        (alerta) => `
            <div class="alert-item ${alerta.tipo}">
                <div class="alert-header">
                    <strong>${alerta.titulo}</strong>
                    <div class="alert-actions">
                        <button class="btn-action btn-edit" onclick="alertSystem.editAlert(${alerta.id})" title="Editar">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-action btn-delete" onclick="alertSystem.deactivateAlert(${alerta.id})" title="Desativar">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                </div>
                <p>${alerta.descricao}</p>
                <div class="alert-details">
                    <small>
                        <i class="fas fa-envelope"></i> ${alerta.email} | 
                        <i class="fas fa-clock"></i> ${this.formatTime(alerta.timestamp)} |
                        <i class="fas fa-tachometer-alt"></i> Limite: ${alerta.threshold}mm
                    </small>
                </div>
            </div>
        `,
      )
      .join("")
  }

  showCreateAlert() {
    // Scroll para o formulário de criação
    document.getElementById("alertForm").scrollIntoView({ behavior: "smooth" })
    document.getElementById("alertPluviometro").focus()
  }

  handleCreateAlert(e) {
    e.preventDefault()

    const pluviometroId = Number.parseInt(document.getElementById("alertPluviometro").value)
    const threshold = Number.parseFloat(document.getElementById("alertThreshold").value)
    const email = document.getElementById("alertEmail").value

    if (!pluviometroId || !threshold || !email) {
      this.showMessage("Preencha todos os campos obrigatórios.", "error")
      return
    }

    // Verificar se já existe alerta para este pluviômetro
    const existingAlert = this.alertas.find((a) => a.pluviometroId === pluviometroId && a.ativo)

    if (existingAlert) {
      this.showMessage("Já existe um alerta ativo para este pluviômetro.", "error")
      return
    }

    const pluviometros = JSON.parse(localStorage.getItem("pluviometros")) || []
    const pluviometro = pluviometros.find((p) => p.id === pluviometroId)

    const novoAlerta = {
      id: Date.now(),
      titulo: `Alerta - ${pluviometro.nome}`,
      descricao: `Alerta configurado para precipitação acima de ${threshold}mm`,
      tipo: "info",
      ativo: true,
      timestamp: new Date().toISOString(),
      pluviometroId: pluviometroId,
      threshold: threshold,
      email: email,
    }

    this.alertas.push(novoAlerta)
    localStorage.setItem("alertas", JSON.stringify(this.alertas))

    this.renderActiveAlerts()
    document.getElementById("alertForm").reset()

    this.showMessage("Alerta criado com sucesso!", "success")

    // Simular verificação de alerta
    this.checkAlertConditions(pluviometroId, threshold)
  }

  checkAlertConditions(pluviometroId, threshold) {
    const pluviometros = JSON.parse(localStorage.getItem("pluviometros")) || []
    const pluviometro = pluviometros.find((p) => p.id === pluviometroId)

    if (pluviometro && pluviometro.ultimaMedicao > threshold) {
      this.triggerAlert(pluviometroId, pluviometro.ultimaMedicao)
    }
  }

  triggerAlert(pluviometroId, medicao) {
    const alerta = this.alertas.find((a) => a.pluviometroId === pluviometroId && a.ativo)

    if (!alerta) return

    const pluviometros = JSON.parse(localStorage.getItem("pluviometros")) || []
    const pluviometro = pluviometros.find((p) => p.id === pluviometroId)

    // Criar notificação de alerta disparado
    const alertaDisparado = {
      id: Date.now(),
      titulo: `ALERTA DISPARADO - ${pluviometro.nome}`,
      descricao: `Precipitação de ${medicao}mm excedeu o limite de ${alerta.threshold}mm`,
      tipo: "warning",
      ativo: true,
      timestamp: new Date().toISOString(),
      pluviometroId: pluviometroId,
      threshold: alerta.threshold,
      email: alerta.email,
    }

    this.alertas.push(alertaDisparado)
    localStorage.setItem("alertas", JSON.stringify(this.alertas))

    this.renderActiveAlerts()
    this.sendEmailNotification(alertaDisparado)

    this.showMessage(`Alerta disparado! E-mail enviado para ${alerta.email}`, "warning")
  }

  sendEmailNotification(alerta) {
    // Simular envio de e-mail
    console.log(`[EMAIL ENVIADO]
            Para: ${alerta.email}
            Assunto: ${alerta.titulo}
            Mensagem: ${alerta.descricao}
            Timestamp: ${alerta.timestamp}
        `)

    // Em um sistema real, aqui seria feita a integração com um serviço de e-mail
    // como SendGrid, AWS SES, ou similar
  }

  editAlert(id) {
    const alerta = this.alertas.find((a) => a.id === id)
    if (!alerta) return

    const newThreshold = prompt(`Novo limite de precipitação (atual: ${alerta.threshold}mm):`, alerta.threshold)
    const newEmail = prompt(`Novo e-mail (atual: ${alerta.email}):`, alerta.email)

    if (newThreshold !== null && newEmail !== null) {
      alerta.threshold = Number.parseFloat(newThreshold)
      alerta.email = newEmail
      alerta.descricao = `Alerta configurado para precipitação acima de ${alerta.threshold}mm`

      localStorage.setItem("alertas", JSON.stringify(this.alertas))
      this.renderActiveAlerts()

      this.showMessage("Alerta atualizado com sucesso!", "success")
    }
  }

  deactivateAlert(id) {
    if (!confirm("Deseja realmente desativar este alerta?")) return

    const alerta = this.alertas.find((a) => a.id === id)
    if (alerta) {
      alerta.ativo = false
      localStorage.setItem("alertas", JSON.stringify(this.alertas))
      this.renderActiveAlerts()

      this.showMessage("Alerta desativado com sucesso!", "success")
    }
  }

  formatTime(timestamp) {
    return new Date(timestamp).toLocaleString("pt-BR")
  }

  showMessage(message, type) {
    const messageDiv = document.createElement("div")
    messageDiv.className = `message ${type}`
    messageDiv.textContent = message
    messageDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 5px;
            color: white;
            font-weight: 500;
            z-index: 1000;
            animation: slideIn 0.3s ease-out;
            ${
              type === "success"
                ? "background: #2ecc71;"
                : type === "warning"
                  ? "background: #f39c12;"
                  : "background: #e74c3c;"
            }
        `

    document.body.appendChild(messageDiv)

    setTimeout(() => {
      messageDiv.remove()
    }, 4000)
  }
}

// Inicializar sistema de alertas
document.addEventListener("DOMContentLoaded", () => {
  window.alertSystem = new AlertSystem()
})
