// Dados 100% fiéis ao sistema
const periciasData = {
    fisicas: ["Atletismo", "Combate Corpo a Corpo", "Pontaria", "Furtividade", "Reflexos"],
    mentais: ["Investigação", "Lógica & Dedução", "Estratégia"],
    tecnicas: ["Hack", "Engenharia", "Análise Tecnológica", "Programação Temporal", "Navegação Temporal", "Medicina"],
    sociais: ["Persuasão", "Enganação", "Intimidação", "Empatia"],
    avancadas: ["Física de Paradoxos", "Cibernética & IA", "Neuroanálise", "Bioengenharia", "Ética Aplicada", "Cronodinâmica Social", "Fenômenos Exóticos"]
};

const bonusUniversidade = {
    todai: { fis_para: 1, eng: 1 },
    kyoto: { hack: 1, ana_tec: 1, fen_exo: 1 },
    osaka: { bioeng: 1 },
    tsukuba: { cib_ia: 2, neuro: 2 },
    inet: { crono_soc: 1, prog_temp: 1, nav_temp: 1 },
    mit: { cib_ia: 3, hack: 3 },
    cern: { fis_para: 1, fen_exo: 1 },
    oxford: { neuro: 1, etica: 1, empa: 1 },
    heidelberg: { crono_soc: 3, log_dedu: 3 },
    volkov: { fen_exo: 5 }
};

function calcularTudo() {
    const fis = parseInt(document.getElementById('attr-fis').value) || 0;
    const tec = parseInt(document.getElementById('attr-tec').value) || 0;
    const formacao = document.getElementById('formacao').value;
    const univ = document.getElementById('universidade').value;
    const nvl = parseInt(document.getElementById('nivel').value) || 1;

    // HP (Vitalidade) = 20 + (FIS × 2) + (NVL × 3)
    let hp = 20 + (fis * 2) + (nvl * 3);
    if (formacao === "bio_medicina") hp += 3; // Bônus Bioengenharia
    document.getElementById('stat-hp').innerText = hp;

    // Estabilidade Temporal (ETP) = 10 + (TEC × 2)
    let etp = 10 + (tec * 2);
    if (formacao === "filosofia_etica") etp += 3; // Bônus Ética
    document.getElementById('stat-etp').innerText = etp;

    // Mochila = NVL + (2 × FIS)
    document.getElementById('stat-mochila').innerText = nvl + (2 * fis);

    renderPericias(univ, nvl);
    renderHabilidades(formacao, univ);
}

function renderPericias(univ, nvl = 1) {
    const container = document.getElementById('skills-container');
    container.innerHTML = "";
    
    // Ler atributos atuais para calcular bônus por perícia
    const attrVals = {
        fis: parseInt(document.getElementById('attr-fis').value) || 0,
        tec: parseInt(document.getElementById('attr-tec').value) || 0,
        soc: parseInt(document.getElementById('attr-soc').value) || 0,
        int: parseInt(document.getElementById('attr-int').value) || 0
    };

    // Mapeamento área -> atributo usado como bônus base
    const areaAttrMap = {
        fisicas: 'fis',
        mentais: 'int',
        tecnicas: 'tec',
        sociais: 'soc',
        avancadas: 'tec'
    };

    // Simplificação de renderização por área
    Object.keys(periciasData).forEach(area => {
        periciasData[area].forEach(p => {
            let bonusUniv = 0;
            // Lógica de bônus automático por Universidade (mesma chave curta)
            if (univ !== "none" && bonusUniversidade[univ]) {
                const pKey = p.toLowerCase().substring(0, 4);
                if (bonusUniversidade[univ][pKey]) bonusUniv = bonusUniversidade[univ][pKey];
            }

            const attrKey = areaAttrMap[area] || 'int';
            // Inicialmente, mostra apenas o bônus da universidade + nível (sem aplicar o atributo)
            const totalBonus = bonusUniv + nvl;

            container.innerHTML += `
                <div class="skill-row">
                    <input class="skill-toggle" type="checkbox" data-attr="${attrKey}" data-univ="${bonusUniv}" data-name="${p}" aria-label="Selecionar perícia ${p}">
                    <span class="skill-name">${p}</span>
                    <input class="skill-points" type="number" min="0" value="0" data-name="${p}" title="Pontos manuais">
                    <span class="skill-bonus" title="Bônus calculado: Atributo: 0 | Universidade: ${bonusUniv} | Nível: ${nvl}">+${totalBonus}</span>
                    <button class="btn-rolar" data-bonus="${totalBonus}" data-name="${p}">ROLAR</button>
                </div>`;
        });
    });

    // Anexa ouvintes aos botões de rolar recém-criados
    container.querySelectorAll('.btn-rolar').forEach(btn => {
        btn.addEventListener('click', () => {
            const bonus = parseInt(btn.getAttribute('data-bonus')) || 0;
            const name = btn.getAttribute('data-name') || '';
            const row = btn.closest('.skill-row');
            const manualPoints = parseInt(row.querySelector('.skill-points').value) || 0;
            const totalBonus = bonus + manualPoints;
            
            rolarD20(totalBonus, name);
            const dieEl = document.getElementById('die-result');
            dieEl.title = `${name} — Rolagem: +${totalBonus} (Bônus: +${bonus} | Pontos: +${manualPoints})`;
        });
    });

    // Ouvintes para as checkboxes que ativam/desativam o atributo nas perícias
    container.querySelectorAll('.skill-toggle').forEach(cb => {
        cb.addEventListener('change', (e) => {
            const checkbox = e.currentTarget;
            const attrKey = checkbox.getAttribute('data-attr');
            const univBonus = parseInt(checkbox.getAttribute('data-univ')) || 0;
            const name = checkbox.getAttribute('data-name') || '';
            const row = checkbox.closest('.skill-row');
            const bonusEl = row.querySelector('.skill-bonus');
            const btn = row.querySelector('.btn-rolar');

            const attrValue = attrVals[attrKey] || 0;
            const attrApplied = checkbox.checked ? attrValue : 0;
            const newTotal = attrApplied + univBonus + nvl;

            bonusEl.innerText = `+${newTotal}`;
            bonusEl.title = `Atributo: ${attrApplied} | Universidade: ${univBonus} | Nível: ${nvl}`;
            if (btn) btn.setAttribute('data-bonus', newTotal);
            if (btn) btn.setAttribute('data-name', name);
        });
    });

    // Ouvintes para o input de pontos manuais
    container.querySelectorAll('.skill-points').forEach(input => {
        input.addEventListener('change', () => {
            const row = input.closest('.skill-row');
            const btn = row.querySelector('.btn-rolar');
            const bonusEl = row.querySelector('.skill-bonus');
            const baseBonus = parseInt(btn.getAttribute('data-bonus')) || 0;
            const manualPoints = parseInt(input.value) || 0;
            
            if (manualPoints > 0) {
                bonusEl.style.color = '#00ff00';
            } else {
                bonusEl.style.color = 'var(--orange)';
            }
        });
    });
}

function renderHabilidades(f, u) {
    const habs = {
        fisica_teorica: "Equações Impossíveis, Colapso Controlado",
        engenharia_avancada: "Reparo em Campo, Improvisação Mortal",
        bio_medicina: "Estabilização Crítica, Aprimoramento Temporário"
        // Adicionar as outras conforme o prompt original
    };
    document.getElementById('hab-display').innerText = habs[f] || "Selecione uma Formação";
    
    // Multiplicador de Todai
    if (u === "todai" && (f === "fisica_teorica" || f === "engenharia_avancada")) {
        document.getElementById('passivo-display').innerText = "ATENÇÃO: Bônus de Formação duplicados pela Todai!";
    } else {
        document.getElementById('passivo-display').innerText = "Nenhum multiplicador ativo.";
    }
}

function rolarD20(bonus = 0, nomePericia = '') {
    const dieEl = document.getElementById('die-result');
    const formulaEl = document.getElementById('die-formula');
    
    // Remove todas as classes anteriores
    dieEl.classList.remove('rolling', 'critico-positivo', 'critico-negativo');
    
    // Adiciona classe para animar
    dieEl.classList.add('rolling');
    
    // Simula números aleatórios durante a animação
    let count = 0;
    const interval = setInterval(() => {
        dieEl.innerText = Math.floor(Math.random() * 20 + 1).toString().padStart(2, '0');
        count++;
        if (count > 12) clearInterval(interval);
    }, 50);
    
    // Após a animação, mostra o resultado final
    setTimeout(() => {
        const roll = Math.floor(Math.random() * 20) + 1;
        const total = roll + (parseInt(bonus) || 0);
        dieEl.innerText = total.toString().padStart(2, '0');
        dieEl.title = `Rolou ${roll} + ${bonus} = ${total}`;
        
        // Mostra a fórmula
        if (bonus > 0) {
            formulaEl.innerText = `d20(${roll}) + ${bonus} = ${total}`;
        } else {
            formulaEl.innerText = '';
        }
        
        // Remove TODAS as classes anteriores
        dieEl.classList.remove('rolling', 'critico-positivo', 'critico-negativo');
        
        // Adiciona classe de crítico baseada no resultado do d20 puro
        if (roll === 20) {
            dieEl.classList.add('critico-positivo');
        } else if (roll === 1) {
            dieEl.classList.add('critico-negativo');
        }
        
        // Registra no log de rolagens
        const tipoRegistro = nomePericia ? 'PERÍCIA' : 'D20';
        const acaoRegistro = nomePericia ? nomePericia : roll;
        const formula = nomePericia ? `d20(${roll}) + ${bonus}` : undefined;
        registrarRolagem(tipoRegistro, acaoRegistro, bonus, total, formula);
    }, 650);
}

function rolarFormula() {
    const formulaInput = document.getElementById('custom-formula');
    const formula = formulaInput.value.trim();
    
    if (!formula) {
        alert('Digite uma fórmula válida!');
        return;
    }
    
    // Valida a fórmula
    if (!validarFormula(formula)) {
        alert('Fórmula inválida! Use formato: 2d4+1d6-1d8+5');
        return;
    }
    
    const dieEl = document.getElementById('die-result');
    const formulaEl = document.getElementById('die-formula');
    
    // Remove todas as classes anteriores
    dieEl.classList.remove('rolling', 'critico-positivo', 'critico-negativo');
    
    // Adiciona classe para animar
    dieEl.classList.add('rolling');
    
    // Simula números aleatórios durante a animação
    let count = 0;
    const interval = setInterval(() => {
        dieEl.innerText = Math.floor(Math.random() * 100).toString().padStart(2, '0');
        count++;
        if (count > 12) clearInterval(interval);
    }, 50);
    
    // Após a animação, mostra o resultado final
    setTimeout(() => {
        const resultado = executarFormula(formula);
        dieEl.innerText = resultado.total.toString().padStart(2, '0');
        dieEl.title = resultado.detalhe;
        formulaEl.innerText = resultado.exibicao;
        
        // Remove TODAS as classes anteriores (sem crítico para fórmulas customizadas)
        dieEl.classList.remove('rolling', 'critico-positivo', 'critico-negativo');
        
        // Registra no log de rolagens
        registrarRolagem('FÓRMULA', formula, 0, resultado.total);
    }, 650);
}

function validarFormula(formula) {
    // Valida se a fórmula é válida: regex que aceita ndX+ndY-n etc
    const regex = /^(\d*d\d+|\d+)(\s*[+\-]\s*(\d*d\d+|\d+))*$/i;
    return regex.test(formula);
}

function executarFormula(formula) {
    // Processa a fórmula e retorna o resultado com detalhes
    const partes = formula.match(/(\d*d\d+|\d+)/gi);
    let total = 0;
    let detalheRolagens = [];
    let sinais = [];
    
    // Extrai os sinais (+ ou -)
    let formulaTemp = formula;
    for (let parte of partes) {
        const idx = formulaTemp.indexOf(parte);
        if (idx > 0) {
            const sinal = formulaTemp.substring(0, idx).trim();
            sinais.push(sinal === '-' ? '-' : '+');
        } else {
            sinais.push('+');
        }
        formulaTemp = formulaTemp.substring(idx + parte.length);
    }
    
    // Executa cada parte da fórmula
    for (let i = 0; i < partes.length; i++) {
        const parte = partes[i].toLowerCase();
        const sinal = sinais[i];
        
        if (parte.includes('d')) {
            // Rola o dado
            const [, num_dados, num_faces] = parte.match(/(\d*)d(\d+)/);
            const dados = parseInt(num_dados) || 1;
            const faces = parseInt(num_faces);
            let resultado_parte = 0;
            let rolagens = [];
            
            for (let j = 0; j < dados; j++) {
                const rolagem = Math.floor(Math.random() * faces) + 1;
                rolagens.push(rolagem);
                resultado_parte += rolagem;
            }
            
            if (sinal === '-') {
                resultado_parte = -resultado_parte;
            }
            total += resultado_parte;
            detalheRolagens.push(`${sinal} ${dados}d${faces}(${rolagens.join('+')})`);
        } else {
            // Número fixo
            const num = parseInt(parte);
            if (sinal === '-') {
                total -= num;
            } else {
                total += num;
            }
            detalheRolagens.push(`${sinal} ${num}`);
        }
    }
    
    return {
        total: total,
        detalhe: `${formula} = ${total}`,
        exibicao: `${detalheRolagens.join(' ')} = ${total}`
    };
}

// Funções de Inventário
function abrirInventario() {
    const modal = document.getElementById('inventory-modal');
    const textarea = document.getElementById('inventory-input');
    const inventarioSalvo = localStorage.getItem('inventario') || '';
    textarea.value = inventarioSalvo;
    modal.classList.add('active');
    textarea.focus();
}

function fecharInventario() {
    const modal = document.getElementById('inventory-modal');
    modal.classList.remove('active');
}

function salvarInventario() {
    const textarea = document.getElementById('inventory-input');
    const contenudo = textarea.value;
    localStorage.setItem('inventario', contenudo);
    fecharInventario();
}

// Fechar modal ao clicar fora
document.addEventListener('click', function(event) {
    const modal = document.getElementById('inventory-modal');
    if (event.target === modal) {
        fecharInventario();
    }
});

// Fechar modal com ESC
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        fecharInventario();
    }
});

// ============ SISTEMA DE SALVAR E IMPORTAR FICHA ============

function coletarDadosFicha() {
    // Coleta todos os dados da ficha
    const dadosFicha = {
        // Campos do header
        nome: document.getElementById('nome').value,
        nivel: parseInt(document.getElementById('nivel').value) || 1,
        formacao: document.getElementById('formacao').value,
        especializacao: document.getElementById('especializacao').value,
        universidade: document.getElementById('universidade').value,
        
        // Atributos
        atributos: {
            fis: parseInt(document.getElementById('attr-fis').value) || 0,
            con: parseInt(document.getElementById('attr-con').value) || 0,
            tec: parseInt(document.getElementById('attr-tec').value) || 0,
            soc: parseInt(document.getElementById('attr-soc').value) || 0,
            int: parseInt(document.getElementById('attr-int').value) || 0
        },
        
        // Perícias (coleta checkboxes marcados e pontos manuais)
        pericias: {},
        
        // Inventário
        inventario: localStorage.getItem('inventario') || '',
        
        // Data de salvamento
        dataSalvamento: new Date().toLocaleString('pt-BR')
    };
    
    // Coleta as perícias
    const skillRows = document.querySelectorAll('.skill-row');
    skillRows.forEach(row => {
        const checkbox = row.querySelector('.skill-toggle');
        const points = row.querySelector('.skill-points');
        const skillName = checkbox.getAttribute('data-name');
        
        if (skillName) {
            dadosFicha.pericias[skillName] = {
                marcada: checkbox.checked,
                pontos: parseInt(points.value) || 0
            };
        }
    });
    
    return dadosFicha;
}

function exportarFicha() {
    const dadosFicha = coletarDadosFicha();
    const nome = dadosFicha.nome || 'Personagem';
    const nomeArquivo = `Ficha_${nome.replace(/\s+/g, '_')}_${Date.now()}.json`;
    
    // Cria o arquivo JSON
    const blob = new Blob([JSON.stringify(dadosFicha, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    // Cria um link e faz o download
    const link = document.createElement('a');
    link.href = url;
    link.download = nomeArquivo;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    alert(`Ficha salva com sucesso como: ${nomeArquivo}`);
}

// Armazena temporariamente os dados para importação
let dadosImportacaoTemp = null;

function importarFicha(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const dados = JSON.parse(e.target.result);
            
            // Valida se tem os campos principais
            if (!dados.nome === undefined && !dados.atributos) {
                alert('Arquivo inválido! Não parece ser uma ficha salva corretamente.');
                return;
            }
            
            // Armazena os dados temporariamente
            dadosImportacaoTemp = dados;
            
            // Mostra o modal de confirmação
            const modal = document.getElementById('import-confirm-modal');
            const infoEl = document.getElementById('import-arquivo-info');
            infoEl.innerHTML = `<strong>Personagem:</strong> ${dados.nome}<br><strong>Nível:</strong> ${dados.nivel}<strong>Salvo em:</strong> ${dados.dataSalvamento}`;
            modal.classList.add('active');
        } catch (error) {
            alert('Erro ao ler o arquivo: ' + error.message);
        }
    };
    reader.readAsText(file);
    
    // Limpa o input para permitir selecionar o mesmo arquivo novamente
    event.target.value = '';
}

function confirmarImportacao() {
    if (!dadosImportacaoTemp) return;
    
    const dados = dadosImportacaoTemp;
    
    try {
        // Carrega os dados na ficha
        document.getElementById('nome').value = dados.nome || '';
        document.getElementById('nivel').value = dados.nivel || 1;
        document.getElementById('formacao').value = dados.formacao || 'none';
        document.getElementById('especializacao').value = dados.especializacao || 'none';
        document.getElementById('universidade').value = dados.universidade || 'none';
        
        // Carrega atributos
        if (dados.atributos) {
            document.getElementById('attr-fis').value = dados.atributos.fis || 0;
            document.getElementById('attr-con').value = dados.atributos.con || 0;
            document.getElementById('attr-tec').value = dados.atributos.tec || 0;
            document.getElementById('attr-soc').value = dados.atributos.soc || 0;
            document.getElementById('attr-int').value = dados.atributos.int || 0;
        }
        
        // Carrega inventário
        if (dados.inventario) {
            localStorage.setItem('inventario', dados.inventario);
        }
        
        // Carrega perícias (precisa re-renderizar primeiro)
        calcularTudo();
        
        // Aguarda um pouco para as perícias serem renderizadas
        setTimeout(() => {
            if (dados.pericias) {
                const skillRows = document.querySelectorAll('.skill-row');
                skillRows.forEach(row => {
                    const checkbox = row.querySelector('.skill-toggle');
                    const points = row.querySelector('.skill-points');
                    const skillName = checkbox.getAttribute('data-name');
                    
                    if (dados.pericias[skillName]) {
                        checkbox.checked = dados.pericias[skillName].marcada || false;
                        points.value = dados.pericias[skillName].pontos || 0;
                        
                        // Dispara o evento de mudança para atualizar os bônus
                        checkbox.dispatchEvent(new Event('change'));
                        points.dispatchEvent(new Event('change'));
                    }
                });
            }
        }, 100);
        
        cancelarImportacao();
        alert('Ficha importada com sucesso!');
    } catch (error) {
        alert('Erro ao importar ficha: ' + error.message);
    }
}

function cancelarImportacao() {
    const modal = document.getElementById('import-confirm-modal');
    modal.classList.remove('active');
    dadosImportacaoTemp = null;
}

// Fechar modal de importação ao clicar fora
document.addEventListener('click', function(event) {
    const modal = document.getElementById('import-confirm-modal');
    if (event.target === modal) {
        cancelarImportacao();
    }
});

// Fechar modal de importação com ESC
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        cancelarImportacao();
    }
});

// ============ SISTEMA DE LOG DE ROLAGENS ============

async function registrarRolagem(tipo, acao, bonus, resultado, formula = undefined) {
    const nome = document.getElementById('nome').value || 'Desconhecido';
    
    const novaRolagem = {
        nome: nome,
        tipo: tipo,
        acao: acao.toString(),
        resultado: parseInt(resultado),
        formula: formula || ""
    };

    // 1. Envia para o Banco de Dados Online
    const { error } = await _supabase
        .from('rolagens')
        .insert([novaRolagem]);

    if (error) console.error('Erro ao enviar para nuvem:', error);
}
    
    // Carrega o log atual
    let log = [];
    try {
        const logSalvo = localStorage.getItem('logRolagens');
        if (logSalvo) {
            log = JSON.parse(logSalvo);
        }
    } catch {
        log = [];
    }
    
    // Adiciona a nova entrada no início
    log.unshift(entrada);
    
    // Mantém apenas as últimas 50 entradas
    if (log.length > 50) {
        log = log.slice(0, 50);
    }
    
    // Salva no localStorage
    localStorage.setItem('logRolagens', JSON.stringify(log));
    
    // Atualiza a exibição
    atualizarExibicaoLog();
    
    // Notifica outras abas/janelas através de evento de storage
    window.dispatchEvent(new StorageEvent('storage', {
        key: 'logRolagens',
        newValue: JSON.stringify(log)
    }));

function atualizarExibicaoLog() {
    const chatLog = document.getElementById('chat-log');
    if (!chatLog) return;
    
    let log = [];
    try {
        const logSalvo = localStorage.getItem('logRolagens');
        if (logSalvo) {
            log = JSON.parse(logSalvo);
        }
    } catch {
        log = [];
    }
    
    if (log.length === 0) {
        chatLog.innerHTML = '<div style="color: #666; text-align: center; padding: 10px;">Nenhuma rolagem registrada...</div>';
        return;
    }
    
    chatLog.innerHTML = log.map(entrada => {
        let acao = entrada.acao;
        let resultado = entrada.resultado;
        let formulaDisplay = '';
        
        if (entrada.tipo === 'D20') {
            acao = `d20 (${acao})${entrada.bonus > 0 ? ' + ' + entrada.bonus : ''}`;
        } else if (entrada.tipo === 'FÓRMULA') {
            // entrada.acao já é a fórmula
        } else if (entrada.tipo === 'PERÍCIA') {
            // entrada.acao é o nome da perícia
            // Mostra a fórmula se estiver disponível
            if (entrada.formula) {
                formulaDisplay = `<span class="log-entry-formula"> [${entrada.formula}]</span>`;
            }
        }
        
        return `
            <div class="log-entry">
                <span class="log-entry-name">${entrada.nome}</span>
                <span class="log-entry-action"> → ${acao}</span>
                <span class="log-entry-result"> = ${resultado}</span>
                ${formulaDisplay}
                <span class="log-entry-time">[${entrada.timestamp}]</span>
            </div>
        `;
    }).join('');
    
    // Faz scroll automático para o topo (entradas mais recentes)
    chatLog.scrollTop = 0;
}

function limparLogRolagens() {
    if (!confirm('Tem certeza que deseja limpar todo o histórico de rolagens?')) {
        return;
    }
    
    localStorage.removeItem('logRolagens');
    atualizarExibicaoLog();
    
    // Notifica outras abas/janelas
    window.dispatchEvent(new StorageEvent('storage', {
        key: 'logRolagens',
        newValue: null
    }));
}

// Ouve mudanças no localStorage para sincronizar entre abas
window.addEventListener('storage', function(event) {
    if (event.key === 'logRolagens') {
        atualizarExibicaoLog();
    }
});

window.onload = function() {
    calcularTudo();
    atualizarExibicaoLog();
};
const _supabase = supabase.createClient('https://rzpnzbtzrnezfjwroagm.supabase.co', 'sb_publishable_colVbw3nLroKypUliA51gQ_FxQn0Ea5');

// Inicia a escuta em tempo real assim que a página carrega
function assinarRealtime() {
    _supabase
        .channel('public:rolagens')
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'rolagens' }, payload => {
            console.log('Nova rolagem detectada!', payload.new);
            adicionarEntradaNoLogVisual(payload.new);
        })
        .subscribe();
}