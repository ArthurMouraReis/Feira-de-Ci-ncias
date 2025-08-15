// Sistema Principal do Dashboard
class Dashboard {
  constructor() {
    this.currentUser = null
    this.map = null
    this.init()
  }

  init() {
    // Verificar autenticação
    if (!this.checkAuth()) {
      window.location.href = "index.html"
      return
    }

    this.setupEventListeners()
    this.initializeMap()
    this.loadDashboardData()
    this.startRealTimeUpdates()
    this.updateCurrentTime()
  }

  checkAuth() {
    const userStr = localStorage.getItem("currentUser")
    if (!userStr) return false

    this.currentUser = JSON.parse(userStr)
    document.getElementById("userName").textContent = this.currentUser.name
    return true
  }

  setupEventListeners() {
    // Menu navigation
    document.querySelectorAll(".menu-item").forEach((item) => {
      item.addEventListener("click", (e) => {
        e.preventDefault()
        const section = item.dataset.section
        this.showSection(section)

        // Update active menu item
        document.querySelectorAll(".menu-item").forEach((mi) => mi.classList.remove("active"))
        item.classList.add("active")

        // Update page title
        const titles = {
          dashboard: "Dashboard",
          pluviometros: "Pluviômetros",
          alertas: "Sistema de Alertas",
          relatorios: "Relatórios",
          usuarios: "Usuários",
        }
        document.getElementById("pageTitle").textContent = titles[section]
      })
    })

    // Logout
    document.getElementById("logoutBtn").addEventListener("click", () => {
      if (confirm("Deseja realmente sair do sistema?")) {
        localStorage.removeItem("currentUser")
        localStorage.removeItem("sessionStart")
        window.location.href = "index.html"
      }
    })

    // Notifications
    document.querySelector(".notification-bell").addEventListener("click", () => {
      this.showNotifications()
    })
  }

  showSection(sectionName) {
    // Hide all sections
    document.querySelectorAll(".content-section").forEach((section) => {
      section.classList.remove("active")
    })

    // Show selected section
    const targetSection = document.getElementById(`${sectionName}-section`)
    if (targetSection) {
      targetSection.classList.add("active")
    }

    // Load section-specific data
    switch (sectionName) {
      case "pluviometros":
        this.loadPluviometros()
        break
      case "alertas":
        this.loadAlertas()
        break
      case "relatorios":
        this.loadRelatorios()
        break
      case "usuarios":
        this.loadUsuarios()
        break
    }
  }

  initializeMap() {
    // Inicializar mapa com Leaflet
    const L = window.L // Declare the variable before using it
    this.map = L.map("map").setView([-28.6784, -49.3514], 8) // Santa Catarina

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors",
    }).addTo(this.map)

    // Adicionar marcadores de pluviômetros
    this.addPluviometroMarkers()
  }

  addPluviometroMarkers() {
    const pluviometros = this.getPluviometros()

    pluviometros.forEach((pluv) => {
      const L = window.L // Declare the variable before using it
      const marker = L.marker([pluv.latitude, pluv.longitude]).addTo(this.map)

      const popupContent = `
                <div>
                    <h4>${pluv.nome}</h4>
                    <p><strong>Cidade:</strong> ${pluv.cidade}</p>
                    <p><strong>Estado:</strong> ${pluv.estado}</p>
                    <p><strong>Última medição:</strong> ${pluv.ultimaMedicao}mm</p>
                    <p><strong>Status:</strong> <span class="status-${pluv.status}">${pluv.status}</span></p>
                </div>
            `

      marker.bindPopup(popupContent)
    })
  }

  loadDashboardData() {
    const pluviometros = this.getPluviometros()
    const alertas = this.getAlertas()

    // Atualizar estatísticas
    document.getElementById("totalPluviometros").textContent = pluviometros.length
    document.getElementById("alertasAtivos").textContent = alertas.filter((a) => a.ativo).length

    const precipitacaoMedia = pluviometros.reduce((sum, p) => sum + p.ultimaMedicao, 0) / pluviometros.length
    document.getElementById("precipitacaoMedia").textContent = precipitacaoMedia.toFixed(1) + "mm"

    document.getElementById("usuariosOnline").textContent = this.getOnlineUsers()

    // Carregar alertas recentes
    this.loadRecentAlerts()
  }

  loadRecentAlerts() {
    const alertsContainer = document.getElementById("recentAlerts")
    const alertas = this.getAlertas().slice(0, 5) // Últimos 5 alertas

    alertsContainer.innerHTML = alertas
      .map(
        (alerta) => `
            <div class="alert-item ${alerta.tipo}">
                <div class="alert-header">
                    <strong>${alerta.titulo}</strong>
                    <span class="alert-time">${this.formatTime(alerta.timestamp)}</span>
                </div>
                <p>${alerta.descricao}</p>
            </div>
        `,
      )
      .join("")
  }

  getPluviometros() {
    // Dados simulados de pluviômetros
    return (
      JSON.parse(localStorage.getItem("pluviometros")) || [
        {
          id: 1,
          nome: "Pluviômetro Criciúma Centro",
          cidade: "Criciúma",
          estado: "SC",
          latitude: -28.6784,
          longitude: -49.3514,
          status: "ativo",
          ultimaMedicao: 12.5,
          ultimaAtualizacao: new Date().toISOString(),
        },
        {
          id: 2,
          nome: "Pluviômetro Florianópolis",
          cidade: "Florianópolis",
          estado: "SC",
          latitude: -27.5954,
          longitude: -48.548,
          status: "ativo",
          ultimaMedicao: 8.3,
          ultimaAtualizacao: new Date().toISOString(),
        },
        {
          id: 3,
          nome: "Pluviômetro Joinville",
          cidade: "Joinville",
          estado: "SC",
          latitude: -26.3045,
          longitude: -48.8487,
          status: "inativo",
          ultimaMedicao: 0.0,
          ultimaAtualizacao: new Date(Date.now() - 86400000).toISOString(),
        },
      ]
    )
  }

  getAlertas() {
    return (
      JSON.parse(localStorage.getItem("alertas")) || [
        {
          id: 1,
          titulo: "Precipitação Intensa",
          descricao: "Pluviômetro Criciúma registrou 15mm em 1 hora",
          tipo: "warning",
          ativo: true,
          timestamp: new Date().toISOString(),
          pluviometroId: 1,
        },
        {
          id: 2,
          titulo: "Sistema Offline",
          descricao: "Pluviômetro Joinville sem comunicação há 2 horas",
          tipo: "error",
          ativo: true,
          timestamp: new Date(Date.now() - 7200000).toISOString(),
          pluviometroId: 3,
        },
      ]
    )
  }

  getOnlineUsers() {
    // Simular usuários online
    return Math.floor(Math.random() * 10) + 5
  }

  startRealTimeUpdates() {
    // Atualizar dados a cada 30 segundos
    setInterval(() => {
      this.loadDashboardData()
      this.updateNotificationCount()
    }, 30000)
  }

  updateCurrentTime() {
    const updateTime = () => {
      const now = new Date()
      document.getElementById("currentTime").textContent = now.toLocaleString("pt-BR")
    }

    updateTime()
    setInterval(updateTime, 1000)
  }

  updateNotificationCount() {
    const alertas = this.getAlertas()
    const activeAlerts = alertas.filter((a) => a.ativo).length
    document.getElementById("notificationCount").textContent = activeAlerts
  }

  showNotifications() {
    const alertas = this.getAlertas().filter((a) => a.ativo)

    let notificationHtml = '<div class="notifications-popup">'
    notificationHtml += "<h3>Notificações Ativas</h3>"

    if (alertas.length === 0) {
      notificationHtml += "<p>Nenhuma notificação ativa</p>"
    } else {
      alertas.forEach((alerta) => {
        notificationHtml += `
                    <div class="notification-item">
                        <strong>${alerta.titulo}</strong>
                        <p>${alerta.descricao}</p>
                        <small>${this.formatTime(alerta.timestamp)}</small>
                    </div>
                `
      })
    }

    notificationHtml += "</div>"

    // Mostrar popup (implementação simplificada)
    alert("Notificações:\n" + alertas.map((a) => `${a.titulo}: ${a.descricao}`).join("\n"))
  }

  formatTime(timestamp) {
    return new Date(timestamp).toLocaleString("pt-BR")
  }

  // Métodos para outras seções serão implementados nos arquivos específicos
  loadPluviometros() {
    // Implementado em pluviometros.js
  }

  loadAlertas() {
    // Implementado em alerts.js
  }

  loadRelatorios() {
    // Implementado em reports.js
  }

  loadUsuarios() {
    // Implementado em users.js
  }
}

// Inicializar dashboard
document.addEventListener("DOMContentLoaded", () => {
  window.dashboard = new Dashboard()
})
