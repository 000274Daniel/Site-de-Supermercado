const CHAVE_CARRINHO = 'carrinho_amigo_do_bolso';

function obterCarrinho() {
    return JSON.parse(localStorage.getItem(CHAVE_CARRINHO)) || [];
}

function salvarCarrinho(carrinho) {
    localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(carrinho));
}

function formatarMoeda(valor) {
    return valor.toFixed(2).replace('.', ',');
}

document.querySelectorAll('button, a, input[type="button"]').forEach(botao => {
    if (botao.textContent.trim() === 'Adicionar ao Carrinho') {
        botao.addEventListener('click', (e) => {
            e.preventDefault();

            const nome = document.querySelector('h1')?.textContent.trim() || 'Produto';
            
            const codigo = nome.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-');

            let preco = 0;
            const textoPagina = document.body.innerText;
            const match = textoPagina.match(/R\$\s*(\d+[.,]\d{2})/);
            if (match) {
                preco = parseFloat(match[1].replace(',', '.'));
            }

            const inputQtd = document.querySelector('input[type="number"], input[type="text"]');
            const quantidade = inputQtd ? parseInt(inputQtd.value, 10) || 1 : 1;

            let imagem = '';
            document.querySelectorAll('img').forEach(img => {
                const src = img.getAttribute('src') || '';
                if (src && !src.includes('Mascote') && !src.includes('carrinho') && !src.includes('foto')) {
                    imagem = src;
                }
            });

            const carrinho = obterCarrinho();
            const existente = carrinho.find(item => item.codigo === codigo);

            if (existente) {
                existente.quantidade += quantidade;
            } else {
                carrinho.push({ codigo, nome, preco, imagem, quantidade });
            }

            salvarCarrinho(carrinho);
            alert(`${quantidade}x ${nome} adicionado ao carrinho!`);
        });
    }
});

function verificarParametrosUrl() {
    const params = new URLSearchParams(window.location.search);
    const codigo = params.get('codigo');
    const nome = params.get('nome');
    const preco = parseFloat(params.get('preco'));
    const imagem = params.get('imagem');
    const quantidade = parseInt(params.get('quantidade') || '1', 10);

    if (codigo && nome && !isNaN(preco) && imagem) {
        const carrinho = obterCarrinho();
        const existente = carrinho.find((item) => item.codigo === codigo);

        if (existente) {
            existente.quantidade += quantidade;
        } else {
            carrinho.push({ codigo, nome, preco, imagem, quantidade });
        }

        salvarCarrinho(carrinho);
        window.history.replaceState({}, document.title, 'carrinho.html');
    }
}

function renderizarCarrinho() {
    const lista = document.getElementById('lista-carrinho');
    if (!lista) return;

    const carrinho = obterCarrinho();
    lista.innerHTML = '';

    if (carrinho.length === 0) {
        lista.innerHTML = `
            <div class="carrinho-vazio">
                <p>Seu carrinho está vazio.</p>
                <a href="amigo-do-bolso.html" class="link-continuar">Continuar comprando</a>
            </div>
        `;
        document.getElementById('valor-total').textContent = '0,00';
        return;
    }

    let somaTotal = 0;

    carrinho.forEach((item, index) => {
        const subtotal = item.preco * item.quantidade;
        somaTotal += subtotal;

        const artigo = document.createElement('article');
        artigo.className = 'item-carrinho';
        artigo.innerHTML = `
            <div class="miniatura-produto">
                <div class="barra-miniatura"></div>
                <div class="img-miniatura">
                    <img src="${item.imagem}" alt="${item.nome}">
                </div>
            </div>

            <div class="info-item">
                <h2 class="nome-item">${item.nome}</h2>
                <div class="controles-quantidade">
                    <button type="button" class="btn-qtd" onclick="alterarQuantidade(${index}, -1)">-</button>
                    <span class="qtd-valor">${item.quantidade}</span>
                    <button type="button" class="btn-qtd" onclick="alterarQuantidade(${index}, 1)">+</button>
                    <button type="button" class="btn-remover" onclick="removerItem(${index})">Remover</button>
                </div>
            </div>

            <div class="valor-item">
                Valor: R$ <span class="preco-subtotal">${formatarMoeda(subtotal)}</span>
            </div>
        `;
        lista.appendChild(artigo);
    });

    document.getElementById('valor-total').textContent = formatarMoeda(somaTotal);
}

function alterarQuantidade(index, delta) {
    const carrinho = obterCarrinho();
    if (!carrinho[index]) return;

    carrinho[index].quantidade += delta;
    if (carrinho[index].quantidade < 1) {
        carrinho[index].quantidade = 1;
    }

    salvarCarrinho(carrinho);
    renderizarCarrinho();
}

function removerItem(index) {
    const carrinho = obterCarrinho();
    carrinho.splice(index, 1);
    salvarCarrinho(carrinho);
    renderizarCarrinho();
}

function finalizarCompra() {
    const carrinho = obterCarrinho();
    if (carrinho.length === 0) {
        alert('Seu carrinho está vazio.');
        return;
    }

    const total = document.getElementById('valor-total').textContent;
    localStorage.removeItem(CHAVE_CARRINHO);
    renderizarCarrinho();

    alert('Pagamento concluído! Total pago: R$ ' + total);
}

window.addEventListener('DOMContentLoaded', () => {
    verificarParametrosUrl();
    renderizarCarrinho();
});