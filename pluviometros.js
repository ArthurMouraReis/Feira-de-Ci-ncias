// Gerenciamento de Pluviômetros
class PluviometroManager {
  constructor() {
    this.pluviometros = []
    this.init()
  }

  init() {
    this.loadPluviometros()
    this.setupEventListeners()
  }

  setupEventListeners() {
    // Botão adicionar pluviômetro
    const addBtn = document.getElementById("addPluviometroBtn")
    if (addBtn) {
      addBtn.addEventListener("click", () => this.showAddModal())
    }

    // Filtros
    const estadoFilter = document.getElementById("estadoFilter")
    const cidadeFilter = document.getElementById("cidadeFilter")
    const searchInput = document.getElementById("searchPluviometro")

    if (estadoFilter) {
      estadoFilter.addEventListener("change", () => this.applyFilters())
    }
    if (cidadeFilter) {
      cidadeFilter.addEventListener("change", () => this.applyFilters())
    }
    if (searchInput) {
      searchInput.addEventListener("input", () => this.applyFilters())
    }

    // Modal
    const modal = document.getElementById("pluviometroModal")
    const closeBtn = modal?.querySelector(".close")
    const form = document.getElementById("pluviometroForm")

    if (closeBtn) {
      closeBtn.addEventListener("click", () => this.hideModal())
    }

    if (form) {
      form.addEventListener("submit", (e) => this.handleSubmit(e))
    }

    // Fechar modal clicando fora
    window.addEventListener("click", (e) => {
      if (e.target === modal) {
        this.hideModal()
      }
    })
  }

  loadPluviometros() {
    this.pluviometros = JSON.parse(localStorage.getItem("pluviometros")) || this.getDefaultPluviometros()
    this.renderTable()
    this.updateCidadeFilter()
  }

  getDefaultPluviometros() {
    const defaultData = [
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
      {
        id: 4,
        nome: "Pluviômetro Blumenau",
        cidade: "Blumenau",
        estado: "SC",
        latitude: -26.9194,
        longitude: -49.0661,
        status: "ativo",
        ultimaMedicao: 15.7,
        ultimaAtualizacao: new Date().toISOString(),
      },
      {
        id: 5,
        nome: "Pluviômetro Chapecó",
        cidade: "Chapecó",
        estado: "SC",
        latitude: -27.1009,
        longitude: -52.6156,
        status: "ativo",
        ultimaMedicao: 3.2,
        ultimaAtualizacao: new Date().toISOString(),
      },
    ]

    localStorage.setItem("pluviometros", JSON.stringify(defaultData))
    return defaultData
  }

  renderTable() {
    const tbody = document.querySelector("#pluviometrosTable tbody")
    if (!tbody) return

    tbody.innerHTML = this.pluviometros
      .map(
        (pluv) => `
            <tr>
                <td>${pluv.id}</td>
                <td>${pluv.nome}</td>
                <td>${pluv.cidade}</td>
                <td>${pluv.estado}</td>
                <td>
                    <span class="status-badge status-${pluv.status}">
                        ${pluv.status === "ativo" ? "Ativo" : "Inativo"}
                    </span>
                </td>
                <td>${pluv.ultimaMedicao}mm</td>
                <td>
                    <button class="btn-action btn-view" onclick="pluviometroManager.viewDetails(${pluv.id})">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-action btn-edit" onclick="pluviometroManager.editPluviometro(${pluv.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-action btn-delete" onclick="pluviometroManager.deletePluviometro(${pluv.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `,
      )
      .join("")
  }

  updateCidadeFilter() {
    const cidadeFilter = document.getElementById("cidadeFilter")
    if (!cidadeFilter) return

    const cidades = [...new Set(this.pluviometros.map((p) => p.cidade))].sort()

    cidadeFilter.innerHTML =
      '<option value="">Todas as Cidades</option>' +
      cidades.map((cidade) => `<option value="${cidade}">${cidade}</option>`).join("")
  }

  applyFilters() {
    const estadoFilter = document.getElementById("estadoFilter")?.value || ""
    const cidadeFilter = document.getElementById("cidadeFilter")?.value || ""
    const searchTerm = document.getElementById("searchPluviometro")?.value.toLowerCase() || ""

    let filtered = this.pluviometros

    if (estadoFilter) {
      filtered = filtered.filter((p) => p.estado === estadoFilter)
    }

    if (cidadeFilter) {
      filtered = filtered.filter((p) => p.cidade === cidadeFilter)
    }

    if (searchTerm) {
      filtered = filtered.filter(
        (p) => p.nome.toLowerCase().includes(searchTerm) || p.cidade.toLowerCase().includes(searchTerm),
      )
    }

    this.renderFilteredTable(filtered)
  }

  renderFilteredTable(pluviometros) {
    const tbody = document.querySelector("#pluviometrosTable tbody")
    if (!tbody) return

    tbody.innerHTML = pluviometros
      .map(
        (pluv) => `
            <tr>
                <td>${pluv.id}</td>
                <td>${pluv.nome}</td>
                <td>${pluv.cidade}</td>
                <td>${pluv.estado}</td>
                <td>
                    <span class="status-badge status-${pluv.status}">
                        ${pluv.status === "ativo" ? "Ativo" : "Inativo"}
                    </span>
                </td>
                <td>${pluv.ultimaMedicao}mm</td>
                <td>
                    <button class="btn-action btn-view" onclick="pluviometroManager.viewDetails(${pluv.id})">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-action btn-edit" onclick="pluviometroManager.editPluviometro(${pluv.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-action btn-delete" onclick="pluviometroManager.deletePluviometro(${pluv.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `,
      )
      .join("")
  }

  showAddModal() {
    document.getElementById("pluviometroModal").style.display = "block"
    document.getElementById("pluviometroForm").reset()
  }

  hideModal() {
    document.getElementById("pluviometroModal").style.display = "none"
  }

  handleSubmit(e) {
    e.preventDefault()

    const formData = new FormData(e.target)
    const pluviometro = {
      id: Date.now(),
      nome: document.getElementById("pluvNome").value,
      cidade: document.getElementById("pluvCidade").value,
      estado: document.getElementById("pluvEstado").value,
      latitude: Number.parseFloat(document.getElementById("pluvLatitude").value),
      longitude: Number.parseFloat(document.getElementById("pluvLongitude").value),
      status: "ativo",
      ultimaMedicao: 0.0,
      ultimaAtualizacao: new Date().toISOString(),
    }

    this.pluviometros.push(pluviometro)
    localStorage.setItem("pluviometros", JSON.stringify(this.pluviometros))

    this.renderTable()
    this.updateCidadeFilter()
    this.hideModal()

    this.showMessage("Pluviômetro adicionado com sucesso!", "success")
  }

  viewDetails(id) {
    const pluv = this.pluviometros.find((p) => p.id === id)
    if (!pluv) return

    const details = `
            Nome: ${pluv.nome}
            Cidade: ${pluv.cidade}
            Estado: ${pluv.estado}
            Coordenadas: ${pluv.latitude}, ${pluv.longitude}
            Status: ${pluv.status}
            Última Medição: ${pluv.ultimaMedicao}mm
            Última Atualização: ${new Date(pluv.ultimaAtualizacao).toLocaleString("pt-BR")}
        `

    alert(details)
  }

  editPluviometro(id) {
    const pluv = this.pluviometros.find((p) => p.id === id)
    if (!pluv) return

    // Preencher formulário com dados existentes
    document.getElementById("pluvNome").value = pluv.nome
    document.getElementById("pluvCidade").value = pluv.cidade
    document.getElementById("pluvEstado").value = pluv.estado
    document.getElementById("pluvLatitude").value = pluv.latitude
    document.getElementById("pluvLongitude").value = pluv.longitude

    this.showAddModal()

    // Modificar comportamento do formulário para edição
    const form = document.getElementById("pluviometroForm")
    form.onsubmit = (e) => {
      e.preventDefault()

      pluv.nome = document.getElementById("pluvNome").value
      pluv.cidade = document.getElementById("pluvCidade").value
      pluv.estado = document.getElementById("pluvEstado").value
      pluv.latitude = Number.parseFloat(document.getElementById("pluvLatitude").value)
      pluv.longitude = Number.parseFloat(document.getElementById("pluvLongitude").value)

      localStorage.setItem("pluviometros", JSON.stringify(this.pluviometros))

      this.renderTable()
      this.updateCidadeFilter()
      this.hideModal()

      this.showMessage("Pluviômetro atualizado com sucesso!", "success")

      // Restaurar comportamento original
      form.onsubmit = (e) => this.handleSubmit(e)
    }
  }

  deletePluviometro(id) {
    if (!confirm("Deseja realmente excluir este pluviômetro?")) return

    this.pluviometros = this.pluviometros.filter((p) => p.id !== id)
    localStorage.setItem("pluviometros", JSON.stringify(this.pluviometros))

    this.renderTable()
    this.updateCidadeFilter()

    this.showMessage("Pluviômetro excluído com sucesso!", "success")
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
            ${type === "success" ? "background: #2ecc71;" : "background: #e74c3c;"}
        `

    document.body.appendChild(messageDiv)

    setTimeout(() => {
      messageDiv.remove()
    }, 3000)
  }
}

// Inicializar gerenciador quando a página carregar
document.addEventListener("DOMContentLoaded", () => {
  window.pluviometroManager = new PluviometroManager()
})
