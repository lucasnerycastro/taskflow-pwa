
"use strict";

// ========================================
// TASKFLOW - GERENCIADOR DE TAREFAS
// ========================================

// 00 - CONFIGURAÇÕES DA API

const API = {
    CREATE: "https://hook.us2.make.com/0ukuhjhcmo2zwplfulmb2kwjo3pcgepj",
    READ: "https://hook.us2.make.com/k8u2fx4xjlrc6nxb4rtx4czn6xk82ra3",
    UPDATE: "https://hook.us2.make.com/rvs4fogsmy13juysjkcvrp9upa9t85bw",
    DELETE: "https://hook.us2.make.com/4rkmox95axdtf0p2xuf3wvv68wu9cxx3"
};

// 01 - ESTADO DO APLICATIVO

let telaAtual = "tela-home";
let origemCadastro = "tela-home";
let tarefas = [];
let tarefaParaExcluir = null;

// 02 - FUNÇÕES AUXILIARES

function obterElemento(id) {
    return document.getElementById(id);
}


async function criarTarefa(tarefa) {
    const resposta = await fetch(API.CREATE, {
        method: "POST",
        body: new URLSearchParams(tarefa)
    });

    if (!resposta.ok) {
        throw new Error("Erro ao cadastrar a tarefa.");
    }

    const dados = await resposta.json();

    if (dados.success !== true) {
        throw new Error("Não foi possível cadastrar a tarefa.");
    }

    return dados;
}


async function atualizarTarefa(tarefa) {
    const resposta = await fetch(API.UPDATE, {
        method: "POST",
        body: new URLSearchParams(tarefa)
    });

    if (!resposta.ok) {
        throw new Error("Erro ao atualizar a tarefa.");
    }

    const dados = await resposta.json();

    if (dados.success !== true) {
        throw new Error("Não foi possível atualizar a tarefa.");
    }

    return dados;
}


async function excluirTarefa(id) {
    const resposta = await fetch(API.DELETE, {
        method: "POST",
        body: new URLSearchParams({ id })
    });

    if (!resposta.ok) {
        throw new Error("Erro ao excluir a tarefa.");
    }

    const dados = await resposta.json();

    if (dados.success !== true) {
        throw new Error("Não foi possível excluir a tarefa.");
    }

    return dados;
}


async function listarTarefas() {
    const resposta = await fetch(API.READ, {
        method: "GET"
    });

    if (!resposta.ok) {
        throw new Error("Erro ao consultar as tarefas.");
    }

    const dados = await resposta.json();

    if (!Array.isArray(dados)) {
        throw new Error("Formato inválido na resposta da API.");
    }

    tarefas = dados;

    return tarefas;
}


function atualizarContadores() {
    const pendentes = tarefas.filter(
        tarefa => tarefa.status === "Pendente"
    ).length;

    const concluidas = tarefas.filter(
        tarefa => tarefa.status === "Concluída"
    ).length;

    obterElemento("total-pendentes").textContent = pendentes;
    obterElemento("total-concluidas").textContent = concluidas;
}


function renderizarTarefas() {
    const lista = obterElemento("lista-tarefas");
    const listaVazia = obterElemento("lista-vazia");
    const template = obterElemento("template-tarefa");

    lista.innerHTML = "";

    lista.hidden = tarefas.length === 0;
    listaVazia.hidden = tarefas.length > 0;

    tarefas.forEach((tarefa) => {
        const clone = template.content.cloneNode(true);

        const card = clone.querySelector(".card-tarefa");

        card.dataset.id = tarefa.id;

        clone.querySelector(".tarefa-titulo").textContent =
            tarefa.titulo;

        clone.querySelector(".tarefa-descricao").textContent =
            tarefa.descricao;

        const dataFormatada = tarefa.data_conclusao
            ? tarefa.data_conclusao.split("-").reverse().join("/")
            : "Não informada";

        clone.querySelector(".tarefa-data").textContent =
            `Data de conclusão: ${dataFormatada}`;

        const status = clone.querySelector(".tarefa-status");

        status.textContent = tarefa.status;

        if (tarefa.status === "Pendente") {
            status.classList.add("status-pendente");
        } else if (tarefa.status === "Concluída") {
            status.classList.add("status-concluida");
        }

        clone.querySelector(".btn-editar")
            .addEventListener("click", () => {
                preencherFormularioEdicao(tarefa);

                mostrarTela("tela-edicao");
            });
            
        clone.querySelector(".btn-excluir")
            .addEventListener("click", () => {
                tarefaParaExcluir = tarefa.id;

                obterElemento("modal-exclusao").showModal();
            });
            
        lista.appendChild(clone);
    });
}


function preencherFormularioEdicao(tarefa) {
    obterElemento("edicao-id").value = tarefa.id;

    obterElemento("edicao-titulo").value = tarefa.titulo;

    obterElemento("edicao-descricao").value =
        tarefa.descricao ?? "";

    obterElemento("edicao-data").value =
        tarefa.data_conclusao ?? "";

    obterElemento("edicao-status").value = tarefa.status;
}


// 03 - NAVEGAÇÃO ENTRE TELAS

function mostrarTela(idTela) {
    const telas = document.querySelectorAll(".tela");

    telas.forEach((tela) => {
        const ativa = tela.id === idTela;

        tela.hidden = !ativa;
        tela.classList.toggle("ativa", ativa);
    });

    telaAtual = idTela;

    window.scrollTo(0, 0);
}

function abrirCadastro() {
    origemCadastro = telaAtual;

    obterElemento("form-cadastro").reset();

    mostrarTela("tela-cadastro");
}

// 04 - EVENTOS DE NAVEGAÇÃO

function configurarNavegacao() {
    obterElemento("btn-minhas-tarefas")
        .addEventListener("click", () => {
            mostrarTela("tela-tarefas");
        });

    obterElemento("btn-nova-tarefa")
        .addEventListener("click", abrirCadastro);

    obterElemento("btn-nova-tarefa-vazia")
        .addEventListener("click", abrirCadastro);

    obterElemento("btn-voltar-tarefas")
        .addEventListener("click", () => {
            mostrarTela("tela-home");
        });

    obterElemento("btn-voltar-cadastro")
        .addEventListener("click", () => {
            mostrarTela(origemCadastro);
        });

    obterElemento("btn-voltar-edicao")
        .addEventListener("click", () => {
            mostrarTela("tela-tarefas");
        });

            // Cancelamento da exclusão de uma tarefa

    obterElemento("btn-cancelar-exclusao")
        .addEventListener("click", () => {
            tarefaParaExcluir = null;

            obterElemento("modal-exclusao").close();
        });

            // Confirmação da exclusão de uma tarefa - DELETE

    obterElemento("btn-confirmar-exclusao")
        .addEventListener("click", async () => {
            if (!tarefaParaExcluir) {
                return;
            }

            const botaoConfirmar =
                obterElemento("btn-confirmar-exclusao");

            const botaoCancelar =
                obterElemento("btn-cancelar-exclusao");

            botaoConfirmar.disabled = true;
            botaoCancelar.disabled = true;

            botaoConfirmar.textContent = "Excluindo...";

            try {
                await excluirTarefa(tarefaParaExcluir);
            } catch (erro) {
                console.error("Erro na exclusão:", erro);

                alert("Não foi possível excluir a tarefa.");

                return;
            } finally {
                botaoConfirmar.disabled = false;
                botaoCancelar.disabled = false;

                botaoConfirmar.textContent = "Excluir";
            }

            tarefaParaExcluir = null;

            obterElemento("modal-exclusao").close();

            try {
                tarefas = await listarTarefas();

                atualizarContadores();
                renderizarTarefas();

                mostrarTela("tela-tarefas");
            } catch (erro) {
                console.error("Erro na consulta:", erro);

                alert(
                    "Tarefa excluída, mas não foi possível atualizar a lista. Recarregue a página."
                );
            }
        });

        // Cadastro de uma nova tarefa - CREATE

    obterElemento("form-cadastro")
        .addEventListener("submit", async (evento) => {
            evento.preventDefault();

            const formulario = evento.currentTarget;
            const botao = obterElemento("btn-salvar-tarefa");

            const tarefa = {
                titulo: obterElemento("cadastro-titulo").value.trim(),
                descricao: obterElemento("cadastro-descricao").value.trim(),
                data_conclusao: obterElemento("cadastro-data").value,
                status: obterElemento("cadastro-status").value
            };

            if (!tarefa.titulo) {
                alert("Informe o título da tarefa.");
                return;
            }

            botao.disabled = true;
            botao.textContent = "Salvando...";

            try {
                await criarTarefa(tarefa);

                alert("Tarefa criada com sucesso!");

                formulario.reset();

                await listarTarefas();
                
                atualizarContadores();
                
                renderizarTarefas();
                
                mostrarTela("tela-tarefas");

            } catch (erro) {
                console.error("Erro no cadastro:", erro);

                alert("Não foi possível confirmar o cadastro. Verifique a conexão e o banco de dados.");

            } finally {
                botao.disabled = false;
                botao.textContent = "Salvar Tarefa";
            }
        });

        // Atualização de uma tarefa existente - UPDATE

    obterElemento("form-edicao")
        .addEventListener("submit", async (evento) => {
            evento.preventDefault();

            const formulario = evento.currentTarget;
            const botao = obterElemento("btn-salvar-alteracoes");

            const tarefa = {
                id: obterElemento("edicao-id").value,
                titulo: obterElemento("edicao-titulo").value.trim(),
                descricao: obterElemento("edicao-descricao").value.trim(),
                data_conclusao: obterElemento("edicao-data").value,
                status: obterElemento("edicao-status").value
            };

            if (!tarefa.id || !tarefa.titulo) {
                alert("Verifique os dados da tarefa.");
                return;
            }

            botao.disabled = true;
            botao.textContent = "Salvando...";

            try {
                await atualizarTarefa(tarefa);

                alert("Tarefa atualizada com sucesso!");

                formulario.reset();

                await listarTarefas();

                atualizarContadores();

                renderizarTarefas();

                mostrarTela("tela-tarefas");

            } catch (erro) {
                console.error("Erro na atualização:", erro);

                alert("Não foi possível confirmar a atualização. Verifique a conexão e o banco de dados.");

            } finally {
                botao.disabled = false;
                botao.textContent = "Salvar Alterações";
            }
        });
}

// 05 - INICIALIZAÇÃO DO APLICATIVO

document.addEventListener("DOMContentLoaded", async () => {
    configurarNavegacao();

    mostrarTela("tela-home");

    try {
        await listarTarefas();

        atualizarContadores();

        renderizarTarefas();
        
        console.log("TaskFlow inicializado com sucesso!");

    } catch (erro) {
        console.error("Erro ao carregar as tarefas:", erro);

        alert("Não foi possível carregar as tarefas. Verifique a conexão e o banco de dados.");
    }
});



// REGISTRO DO SERVICE WORKER

if ("serviceWorker" in navigator) {

    window.addEventListener("load", () => {

        navigator.serviceWorker
            .register("./service-worker.js")
            .then(registration => {

                console.log(
                    "Service Worker registrado com sucesso!",
                    registration.scope
                );

            })
            .catch(error => {

                console.error(
                    "Erro ao registrar o Service Worker:",
                    error
                );

            });

    });

}
