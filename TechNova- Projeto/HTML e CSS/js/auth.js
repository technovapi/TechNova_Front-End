// ================================================================
// TECHNOVA — AUTENTICAÇÃO FIREBASE
// Responsável pelo cadastro e login dos usuários.
// ================================================================

import { auth, db } from "./firebase.js";

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    updateProfile,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
    doc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";


// ================================================================
// 1. MENSAGENS E TRATAMENTO DE ERROS
// ================================================================

function mostrarMensagem(elemento, mensagem, tipo = "erro") {
    if (!elemento) return;

    elemento.textContent = mensagem;
    elemento.hidden = !mensagem;

    elemento.style.marginTop = "12px";
    elemento.style.color = tipo === "sucesso" ? "#18794e" : "#b42318";
}

function obterMensagemErro(error) {
    const mensagens = {
        "auth/invalid-email":
            "O endereço de e-mail informado é inválido.",

        "auth/user-not-found":
            "E-mail ou senha incorretos.",

        "auth/wrong-password":
            "E-mail ou senha incorretos.",

        "auth/invalid-credential":
            "E-mail ou senha incorretos.",

        "auth/email-already-in-use":
            "Já existe uma conta cadastrada com esse e-mail.",

        "auth/weak-password":
            "A senha precisa ter pelo menos 6 caracteres.",

        "auth/too-many-requests":
            "Muitas tentativas. Aguarde um pouco antes de tentar novamente.",

        "auth/network-request-failed":
            "Falha na conexão. Verifique sua internet.",

        "auth/operation-not-allowed":
            "O cadastro por e-mail e senha não está habilitado no Firebase."
    };

    return mensagens[error.code] ||
        "Não foi possível concluir a operação. Tente novamente.";
}


// ================================================================
// 2. CADASTRO DE USUÁRIOS
// ================================================================

const cadastroForm = document.querySelector("#register-form");

if (cadastroForm) {

    const mensagem = document.querySelector("#register-message");
    const botao = cadastroForm.querySelector('button[type="submit"]');

    cadastroForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        mostrarMensagem(mensagem, "");

        const nome = cadastroForm.elements.nome.value.trim();
        const email = cadastroForm.elements.email.value.trim();
        const senha = cadastroForm.elements.senha.value;
        const confirmarSenha = cadastroForm.elements.confirmarSenha.value;

        // Verifica se as senhas são iguais.
        if (senha !== confirmarSenha) {
            mostrarMensagem(mensagem, "As senhas não coincidem.");
            return;
        }

        if (!nome) {
            mostrarMensagem(mensagem, "Informe seu nome ou empresa.");
            return;
        }

        botao.disabled = true;
        botao.textContent = "Criando conta...";

        try {

            // Cria a conta no Firebase Authentication.
            const resultado = await createUserWithEmailAndPassword(
                auth,
                email,
                senha
            );

            const user = resultado.user;

            // Define o nome de exibição da conta.
            try {

                await updateProfile(user, {
                    displayName: nome
                });

                // Salva os dados complementares no Firestore.
                await setDoc(doc(db, "users", user.uid), {
                    nome: nome,
                    email: user.email,
                    createdAt: serverTimestamp()
                });

            } catch (profileError) {

                console.error(
                    "Conta criada, mas houve um erro ao salvar o perfil:",
                    profileError
                );

                mostrarMensagem(
                    mensagem,
                    "Sua conta foi criada no Authentication, mas não foi possível salvar seu perfil no Firestore. Não tente cadastrar novamente com o mesmo e-mail. Precisamos verificar esse erro."
                );

                return;
            }

            // Cadastro concluído.
            window.location.href = "index.html";

        } catch (error) {

            console.error("Erro no cadastro:", error);

            mostrarMensagem(
                mensagem,
                obterMensagemErro(error)
            );

        } finally {

            botao.disabled = false;
            botao.textContent = "Criar conta";
        }
    });
}


// ================================================================
// 3. LOGIN DE USUÁRIOS
// ================================================================

const loginForm = document.querySelector("#login-form");

if (loginForm) {

    const mensagem = document.querySelector("#login-message");
    const botao = loginForm.querySelector('button[type="submit"]');

    loginForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        mostrarMensagem(mensagem, "");

        const email = loginForm.elements.email.value.trim();
        const senha = loginForm.elements.senha.value;

        botao.disabled = true;
        botao.textContent = "Entrando...";

        try {

            // Verifica as credenciais no Firebase Authentication.
            await signInWithEmailAndPassword(
                auth,
                email,
                senha
            );

            // Login concluído.
            window.location.href = "index.html";

        } catch (error) {

            console.error("Erro no login:", error);

            mostrarMensagem(
                mensagem,
                obterMensagemErro(error)
            );

        } finally {

            botao.disabled = false;
            botao.textContent = "Entrar";
        }
    });
}

// ================================================================
// 4. GERENCIAMENTO DE SESSÃO E CABEÇALHO
// ================================================================

const authActions = document.querySelector("#auth-actions");

if (authActions) {

    onAuthStateChanged(auth, (user) => {

        // Limpa os elementos atuais do cabeçalho.
        authActions.replaceChildren();

        if (user) {

            // Usuário autenticado.
            const nome = user.displayName || "Cliente";

            // Saudação personalizada.
            const greeting = document.createElement("span");

            greeting.className = "btn btn-outline";
            greeting.textContent = `Olá, ${nome}!`;

            // Botão de sair.
            const logoutButton = document.createElement("button");

            logoutButton.type = "button";
            logoutButton.className = "btn btn-gold";
            logoutButton.textContent = "Sair";

            logoutButton.addEventListener("click", async () => {

                logoutButton.disabled = true;
                logoutButton.textContent = "Saindo...";

                try {

                    await signOut(auth);

                } catch (error) {

                    console.error("Erro ao sair:", error);

                    alert(
                        "Não foi possível encerrar sua sessão. Tente novamente."
                    );

                    logoutButton.disabled = false;
                    logoutButton.textContent = "Sair";
                }
            });

            authActions.append(greeting, logoutButton);

        } else {

            // Usuário não autenticado.
            const loginLink = document.createElement("a");

            loginLink.className = "btn btn-outline";
            loginLink.href = "entrar.html";
            loginLink.textContent = "Entrar";

            const registerLink = document.createElement("a");

            registerLink.className = "btn btn-gold";
            registerLink.href = "cadastrar.html";
            registerLink.textContent = "Cadastrar";

            authActions.append(loginLink, registerLink);
        }
    });
}