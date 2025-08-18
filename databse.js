// Sistema de Conexão com Banco de Dados
class DatabaseConnection {
  constructor() {
    this.db = null
    this.dbName = "sistema_alerta_risco"
    this.version = 1
    this.isUsingFallback = false
    this.init()
  }

  async init() {
    try {
      await this.openDatabase()
      await this.createTables()
      await this.seedDefaultData()
      console.log("[DATABASE] Sistema de banco de dados inicializado com sucesso")
    } catch (error) {
      console.error("[DATABASE] Erro ao inicializar banco de dados:", error)
      // Fallback para localStorage se IndexedDB falhar
      this.isUsingFallback = true
      this.initializeLocalStorageFallback()
    }
  }

  openDatabase() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version)

      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        this.db = request.result
        resolve(this.db)
      }

      request.onupgradeneeded = (event) => {
        this.db = event.target.result
        this.createObjectStores()
      }
    })
  }

  createObjectStores() {
    // Tabela de Usuários
    if (!this.db.objectStoreNames.contains("users")) {
      const userStore = this.db.createObjectStore("users", { keyPath: "id", autoIncrement: true })
      userStore.createIndex("email", "email", { unique: true })
      userStore.createIndex("cpf", "cpf", { unique: true })
      userStore.createIndex("role", "role", { unique: false })
    }

    // Tabela de Pluviômetros
    if (!this.db.objectStoreNames.contains("pluviometros")) {
      const pluvStore = this.db.createObjectStore("pluviometros", { keyPath: "id", autoIncrement: true })
      pluvStore.createIndex("cidade", "cidade", { unique: false })
      pluvStore.createIndex("estado", "estado", { unique: false })
      pluvStore.createIndex("status", "status", { unique: false })
    }

    // Tabela de Medições
    if (!this.db.objectStoreNames.contains("medicoes")) {
      const medicaoStore = this.db.createObjectStore("medicoes", { keyPath: "id", autoIncrement: true })
      medicaoStore.createIndex("pluviometroId", "pluviometroId", { unique: false })
      medicaoStore.createIndex("timestamp", "timestamp", { unique: false })
      medicaoStore.createIndex("data", "data", { unique: false })
    }

    // Tabela de Relatórios
    if (!this.db.objectStoreNames.contains("reports")) {
      const reportStore = this.db.createObjectStore("reports", { keyPath: "id", autoIncrement: true })
      reportStore.createIndex("createdBy", "createdBy", { unique: false })
      reportStore.createIndex("type", "type", { unique: false })
      reportStore.createIndex("createdAt", "createdAt", { unique: false })
    }

    // Tabela de Alertas
    if (!this.db.objectStoreNames.contains("alertas")) {
      const alertStore = this.db.createObjectStore("alertas", { keyPath: "id", autoIncrement: true })
      alertStore.createIndex("pluviometroId", "pluviometroId", { unique: false })
      alertStore.createIndex("ativo", "ativo", { unique: false })
      alertStore.createIndex("tipo", "tipo", { unique: false })
    }

    // Tabela de Sessões
    if (!this.db.objectStoreNames.contains("sessions")) {
      const sessionStore = this.db.createObjectStore("sessions", { keyPath: "userId" })
      sessionStore.createIndex("sessionToken", "sessionToken", { unique: true })
    }
  }

  async createTables() {
    // As tabelas já são criadas no onupgradeneeded
    console.log("[DATABASE] Tabelas verificadas/criadas")
  }

  async seedDefaultData() {
    try {
      // Verificar se já existem dados
      const userCount = await this.count("users")
      if (userCount > 0) {
        console.log("[DATABASE] Dados já existem, pulando seed")
        return
      }

      // Usuários padrão
      const defaultUsers = [
        {
          name: "Administrador Sistema",
          email: "admin@cemaden.gov.br",
          password: "admin123",
          cpf: "000.000.000-00",
          role: "admin",
          active: true,
          lastAccess: new Date().toISOString(),
          createdAt: new Date().toISOString(),
        },
        {
          name: "João Silva - Defesa Civil",
          email: "joao@defesacivil.sc.gov.br",
          password: "defesa123",
          cpf: "111.111.111-11",
          role: "defesa_civil",
          active: true,
          lastAccess: new Date().toISOString(),
          createdAt: new Date().toISOString(),
        },
        {
          name: "Maria Santos - Bombeiros",
          email: "maria@bombeiros.sc.gov.br",
          password: "bombeiros123",
          cpf: "222.222.222-22",
          role: "bombeiros",
          active: true,
          lastAccess: new Date().toISOString(),
          createdAt: new Date().toISOString(),
        },
      ]

      for (const user of defaultUsers) {
        await this.insert("users", user)
      }

      // Pluviômetros padrão
      const defaultPluviometros = [
        {
          nome: "Pluviômetro Criciúma Centro",
          cidade: "Criciúma",
          estado: "SC",
          latitude: -28.6784,
          longitude: -49.3514,
          status: "ativo",
          ultimaMedicao: 12.5,
          ultimaAtualizacao: new Date().toISOString(),
          createdAt: new Date().toISOString(),
        },
        {
          nome: "Pluviômetro Florianópolis",
          cidade: "Florianópolis",
          estado: "SC",
          latitude: -27.5954,
          longitude: -48.548,
          status: "ativo",
          ultimaMedicao: 8.3,
          ultimaAtualizacao: new Date().toISOString(),
          createdAt: new Date().toISOString(),
        },
        {
          nome: "Pluviômetro Joinville",
          cidade: "Joinville",
          estado: "SC",
          latitude: -26.3045,
          longitude: -48.8487,
          status: "inativo",
          ultimaMedicao: 0.0,
          ultimaAtualizacao: new Date(Date.now() - 86400000).toISOString(),
          createdAt: new Date().toISOString(),
        },
        {
          nome: "Pluviômetro Blumenau",
          cidade: "Blumenau",
          estado: "SC",
          latitude: -26.9194,
          longitude: -49.0661,
          status: "ativo",
          ultimaMedicao: 15.7,
          ultimaAtualizacao: new Date().toISOString(),
          createdAt: new Date().toISOString(),
        },
        {
          nome: "Pluviômetro Chapecó",
          cidade: "Chapecó",
          estado: "SC",
          latitude: -27.1009,
          longitude: -52.6156,
          status: "ativo",
          ultimaMedicao: 3.2,
          ultimaAtualizacao: new Date().toISOString(),
          createdAt: new Date().toISOString(),
        },
      ]

      for (const pluv of defaultPluviometros) {
        await this.insert("pluviometros", pluv)
      }

      // Gerar algumas medições históricas
      await this.generateHistoricalMeasurements()

      console.log("[DATABASE] Dados padrão inseridos com sucesso")
    } catch (error) {
      console.error("[DATABASE] Erro ao inserir dados padrão:", error)
    }
  }

  async generateHistoricalMeasurements() {
    const pluviometros = await this.getAll("pluviometros")
    const now = new Date()

    for (const pluv of pluviometros) {
      // Gerar medições dos últimos 30 dias
      for (let i = 30; i >= 0; i--) {
        const date = new Date(now)
        date.setDate(date.getDate() - i)

        // Gerar 4 medições por dia (a cada 6 horas)
        for (let hour = 0; hour < 24; hour += 6) {
          const measurementDate = new Date(date)
          measurementDate.setHours(hour, 0, 0, 0)

          const medicao = {
            pluviometroId: pluv.id,
            valor: Math.random() * 25, // 0-25mm
            timestamp: measurementDate.toISOString(),
            data: measurementDate.toISOString().split("T")[0], // YYYY-MM-DD
            hora: measurementDate.toTimeString().split(" ")[0], // HH:MM:SS
            createdAt: measurementDate.toISOString(),
          }

          await this.insert("medicoes", medicao)
        }
      }
    }
  }

  // Métodos CRUD genéricos
  async insert(storeName, data) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], "readwrite")
      const store = transaction.objectStore(storeName)
      const request = store.add(data)

      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }

  async update(storeName, data) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], "readwrite")
      const store = transaction.objectStore(storeName)
      const request = store.put(data)

      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }

  async delete(storeName, id) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], "readwrite")
      const store = transaction.objectStore(storeName)
      const request = store.delete(id)

      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }

  async get(storeName, id) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], "readonly")
      const store = transaction.objectStore(storeName)
      const request = store.get(id)

      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }

  async getAll(storeName) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], "readonly")
      const store = transaction.objectStore(storeName)
      const request = store.getAll()

      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }

  async getByIndex(storeName, indexName, value) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], "readonly")
      const store = transaction.objectStore(storeName)
      const index = store.index(indexName)
      const request = index.getAll(value)

      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }

  async count(storeName) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], "readonly")
      const store = transaction.objectStore(storeName)
      const request = store.count()

      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }

  // Métodos específicos para consultas complexas
  async getMeasurementsByDateRange(pluviometroId, startDate, endDate) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(["medicoes"], "readonly")
      const store = transaction.objectStore("medicoes")
      const index = store.index("pluviometroId")
      const request = index.getAll(pluviometroId)

      request.onsuccess = () => {
        const measurements = request.result.filter((m) => {
          const date = new Date(m.timestamp)
          return date >= new Date(startDate) && date <= new Date(endDate)
        })
        resolve(measurements)
      }
      request.onerror = () => reject(request.error)
    })
  }

  async getActiveAlerts() {
    return this.getByIndex("alertas", "ativo", true)
  }

  async getUserByEmail(email) {
    const users = await this.getByIndex("users", "email", email)
    return users.length > 0 ? users[0] : null
  }

  async getPluviometrosByCity(cidade) {
    return this.getByIndex("pluviometros", "cidade", cidade)
  }

  // Fallback para localStorage
  initializeLocalStorageFallback() {
    console.warn("[DATABASE] Usando localStorage como fallback")

    // Migrar dados do localStorage se existirem
    this.migrateFromLocalStorage()
  }

  migrateFromLocalStorage() {
    const tables = ["users", "pluviometros", "reports", "alertas"]

    tables.forEach((table) => {
      const data = localStorage.getItem(table)
      if (data) {
        try {
          const parsedData = JSON.parse(data)
          localStorage.setItem(`db_${table}`, JSON.stringify(parsedData))
          console.log(`[DATABASE] Migrados ${parsedData.length} registros de ${table}`)
        } catch (error) {
          console.error(`[DATABASE] Erro ao migrar ${table}:`, error)
        }
      }
    })
  }

  // Métodos para fallback localStorage
  async fallbackInsert(storeName, data) {
    const items = JSON.parse(localStorage.getItem(`db_${storeName}`) || "[]")
    data.id = data.id || Date.now()
    items.push(data)
    localStorage.setItem(`db_${storeName}`, JSON.stringify(items))
    return data.id
  }

  async fallbackGetAll(storeName) {
    return JSON.parse(localStorage.getItem(`db_${storeName}`) || "[]")
  }

  async fallbackUpdate(storeName, data) {
    const items = JSON.parse(localStorage.getItem(`db_${storeName}`) || "[]")
    const index = items.findIndex((item) => item.id === data.id)
    if (index !== -1) {
      items[index] = data
      localStorage.setItem(`db_${storeName}`, JSON.stringify(items))
    }
    return data
  }

  async fallbackDelete(storeName, id) {
    const items = JSON.parse(localStorage.getItem(`db_${storeName}`) || "[]")
    const filtered = items.filter((item) => item.id !== id)
    localStorage.setItem(`db_${storeName}`, JSON.stringify(filtered))
    return true
  }

  // Wrapper methods que escolhem entre IndexedDB e localStorage
  async safeInsert(storeName, data) {
    if (this.isUsingFallback) {
      return this.fallbackInsert(storeName, data)
    }
    return this.insert(storeName, data)
  }

  async safeGetAll(storeName) {
    if (this.isUsingFallback) {
      return this.fallbackGetAll(storeName)
    }
    return this.getAll(storeName)
  }

  async safeUpdate(storeName, data) {
    if (this.isUsingFallback) {
      return this.fallbackUpdate(storeName, data)
    }
    return this.update(storeName, data)
  }

  async safeDelete(storeName, id) {
    if (this.isUsingFallback) {
      return this.fallbackDelete(storeName, id)
    }
    return this.delete(storeName, id)
  }
}

// Instância global do banco de dados
window.database = new DatabaseConnection()

// Exportar para uso em módulos
if (typeof module !== "undefined" && module.exports) {
  module.exports = DatabaseConnection
}
