// Gerenciamento de Usuários
class UserManager {
  constructor() {
    this.users = []
    this.currentUser = null
    this.init()
  }

  init() {
    this.currentUser = JSON.parse(localStorage.getItem("currentUser"))
    this.loadUsers()
    this.setupEventListeners()
  }

  setupEventListeners() {
    const addUserBtn = document.getElementById("addUserBtn")

    if (addUserBtn) {
      addUserBtn.addEventListener("click", () => this.showAddUserModal())
    }
  }

  loadUsers() {
    this.users = JSON.parse(localStorage.getItem("users")) || []
    this.renderUsersTable()
  }

  renderUsersTable() {
    const tbody = document.querySelector("#usersTable tbody")
    if (!tbody) return

    tbody.innerHTML = this.users
      .map(
        (user) => `
            <tr>
                <td>${user.name}</td>
                <td>${user.email}</td>
                <td>
                    <span class="role-badge role-${user.role}">
                        ${this.getRoleLabel(user.role)}
                    </span>
                </td>
                <td>
                    <span class="status-badge ${user.active ? "status-active" : "status-inactive"}">
                        ${user.active ? "Ativo" : "Inativo"}
                    </span>
                </td>
                <td>${new Date(user.lastAccess).toLocaleString("pt-BR")}</td>
                <td>
                    <button class="btn-action btn-view" onclick="userManager.viewUser(${user.id})" title="Visualizar">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-action btn-edit" onclick="userManager.editUser(${user.id})" title="Editar">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-action ${user.active ? "btn-delete" : "btn-view"}" 
                            onclick="userManager.toggleUserStatus(${user.id})" 
                            title="${user.active ? "Desativar" : "Ativar"}">
                        <i class="fas fa-${user.active ? "ban" : "check"}"></i>
                    </button>
                    ${
                      this.currentUser.role === "admin" && user.id !== this.currentUser.id
                        ? `<button class="btn-action btn-delete" onclick="userManager.deleteUser(${user.id})" title="Excluir">
                            <i class="fas fa-trash"></i>
                        </button>`
                        : ""
                    }
                </td>
            </tr>
        `,
      )
      .join("")
  }

  getRoleLabel(role) {
    const roles = {
      admin: "Administrador",
      defesa_civil: "Defesa Civil",
      bombeiros: "Bombeiros",
      comunidade: "Comunidade",
    }
    return roles[role] || role
  }

  showAddUserModal() {
    const modalHtml = `
            <div id="userModal" class="modal" style="display: block;">
                <div class="modal-content">
                    <span class="close" onclick="userManager.hideUserModal()">&times;</span>
                    <h2>Adicionar Usuário</h2>
                    <form id="userForm">
                        <div class="form-group">
                            <label for="userName">Nome Completo:</label>
                            <input type="text" id="userName" required>
                        </div>
                        
                        <div class="form-group">
                            <label for="userEmail">E-mail:</label>
                            <input type="email" id="userEmail" required>
                        </div>
                        
                        <div class="form-group">
                            <label for="userCpf">CPF:</label>
                            <input type="text" id="userCpf" required>
                        </div>
                        
                        <div class="form-group">
                            <label for="userRole">Função:</label>
                            <select id="userRole" required>
                                <option value="">Selecione...</option>
                                <option value="defesa_civil">Defesa Civil</option>
                                <option value="bombeiros">Corpo de Bombeiros</option>
                                <option value="comunidade">Comunidade</option>
                                ${this.currentUser.role === "admin" ? '<option value="admin">Administrador</option>' : ""}
                            </select>
                        </div>
                        
                        <div class="form-group">
                            <label for="userPassword">Senha:</label>
                            <input type="password" id="userPassword" required>
                        </div>
                        
                        <button type="submit" class="btn-primary">Salvar</button>
                        <button type="button" onclick="userManager.hideUserModal()" class="btn-secondary">Cancelar</button>
                    </form>
                </div>
            </div>
        `

    // Remover modal existente se houver
    const existingModal = document.getElementById("userModal")
    if (existingModal) {
      existingModal.remove()
    }

    document.body.insertAdjacentHTML("beforeend", modalHtml)

    // Adicionar event listener para o formulário
    document.getElementById("userForm").addEventListener("submit", (e) => {
      this.handleAddUser(e)
    })
  }

  hideUserModal() {
    const modal = document.getElementById("userModal")
    if (modal) {
      modal.remove()
    }
  }

  handleAddUser(e) {
    e.preventDefault()

    const name = document.getElementById("userName").value
    const email = document.getElementById("userEmail").value
    const cpf = document.getElementById("userCpf").value
    const role = document.getElementById("userRole").value
    const password = document.getElementById("userPassword").value

    // Verificar se e-mail já existe
    if (this.users.find((u) => u.email === email)) {
      this.showMessage("E-mail já cadastrado no sistema.", "error")
      return
    }

    const newUser = {
      id: Date.now(),
      name: name,
      email: email,
      cpf: cpf,
      role: role,
      password: password,
      active: true,
      lastAccess: new Date().toISOString(),
    }

    this.users.push(newUser)
    localStorage.setItem("users", JSON.stringify(this.users))

    this.renderUsersTable()
    this.hideUserModal()

    this.showMessage("Usuário adicionado com sucesso!", "success")
  }

  viewUser(id) {
    const user = this.users.find((u) => u.id === id)
    if (!user) return

    const details = `
            Nome: ${user.name}
            E-mail: ${user.email}
            CPF: ${user.cpf}
            Função: ${this.getRoleLabel(user.role)}
            Status: ${user.active ? "Ativo" : "Inativo"}
            Último Acesso: ${new Date(user.lastAccess).toLocaleString("pt-BR")}
        `

    alert(details)
  }

  editUser(id) {
    const user = this.users.find((u) => u.id === id)
    if (!user) return

    const newName = prompt("Nome:", user.name)
    const newEmail = prompt("E-mail:", user.email)

    if (newName && newEmail) {
      // Verificar se o novo e-mail já existe (exceto para o próprio usuário)
      const existingUser = this.users.find((u) => u.email === newEmail && u.id !== id)
      if (existingUser) {
        this.showMessage("E-mail já cadastrado para outro usuário.", "error")
        return
      }

      user.name = newName
      user.email = newEmail

      localStorage.setItem("users", JSON.stringify(this.users))
      this.renderUsersTable()

      this.showMessage("Usuário atualizado com sucesso!", "success")
    }
  }

  toggleUserStatus(id) {
    const user = this.users.find((u) => u.id === id)
    if (!user) return

    if (user.id === this.currentUser.id) {
      this.showMessage("Você não pode desativar sua própria conta.", "error")
      return
    }

    const action = user.active ? "desativar" : "ativar"
    if (!confirm(`Deseja realmente ${action} este usuário?`)) return

    user.active = !user.active
    localStorage.setItem("users", JSON.stringify(this.users))
    this.renderUsersTable()

    this.showMessage(`Usuário ${action}do com sucesso!`, "success")
  }

  deleteUser(id) {
    const user = this.users.find((u) => u.id === id)
    if (!user) return

    if (user.id === this.currentUser.id) {
      this.showMessage("Você não pode excluir sua própria conta.", "error")
      return
    }

    if (!confirm(`Deseja realmente excluir o usuário "${user.name}"?`)) return

    this.users = this.users.filter((u) => u.id !== id)
    localStorage.setItem("users", JSON.stringify(this.users))
    this.renderUsersTable()

    this.showMessage("Usuário excluído com sucesso!", "success")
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

// Adicionar estilos para badges de função
const roleStyles = `
    .role-badge {
        padding: 4px 8px;
        border-radius: 12px;
        font-size: 12px;
        font-weight: 500;
    }
    
    .role-admin {
        background: #e74c3c;
        color: white;
    }
    
    .role-defesa_civil {
        background: #3498db;
        color: white;
    }
    
    .role-bombeiros {
        background: #e67e22;
        color: white;
    }
    
    .role-comunidade {
        background: #2ecc71;
        color: white;
    }
`

// Adicionar estilos ao documento
const styleSheet = document.createElement("style")
styleSheet.textContent = roleStyles
document.head.appendChild(styleSheet)

// Inicializar gerenciador de usuários
document.addEventListener("DOMContentLoaded", () => {
  window.userManager = new UserManager()
})
