const bgImages = [
    'banner_180x80cm_Neo.jpg',
    'feed_1080x1440px_Neo.png',
    'storie_1080x1920px_Neo.png'
];

let logoImage = null;
const canvases = [
    document.getElementById('canvas1'),
    document.getElementById('canvas2'),
    document.getElementById('canvas3')
];
const contexts = canvases.map(c => c.getContext('2d'));

const generateBtn = document.getElementById('generateBtn');
const downloadAllBtn = document.getElementById('downloadAllBtn');
const companyNameInput = document.getElementById('companyName');
const phoneNumberInput = document.getElementById('phoneNumber');
const logoUploadInput = document.getElementById('logoUpload');
const whatsappMessageInput = document.getElementById('whatsappMessage');
const sendWhatsappBtn = document.getElementById('sendWhatsappBtn');

// Atualiza o texto do whatsapp automaticamente quando altera o nome
const updateWhatsappText = () => {
    const nome = companyNameInput.value.trim() || '_________';
    whatsappMessageInput.value = `A academia ${nome} agora é parceira oficial gestão NEO, muito mais que natação!`;
};
companyNameInput.addEventListener('input', updateWhatsappText);
updateWhatsappText(); // Inicializa o texto

// Enviar texto para WhatsApp Web
sendWhatsappBtn.addEventListener('click', () => {
    const message = whatsappMessageInput.value;
    const url = `https://web.whatsapp.com/send?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
});

// Posições baseadas nos blocos em branco de cada imagem
// Template 1 (Banner): x=494, y=5053, w=2162, h=976
// Template 2 (Feed): x=320, y=1027, w=439, h=198
// Template 3 (Storie): x=247, y=1369, w=585, h=264
const renderConfig = [
    { logoX: 494, logoY: 5053, logoWidth: 2162, logoHeight: 976, textColor: '#000000', fontSizeBase: 100 },
    { logoX: 320, logoY: 1027, logoWidth: 439,  logoHeight: 198, textColor: '#000000', fontSizeBase: 24 },
    { logoX: 247, logoY: 1369, logoWidth: 585,  logoHeight: 264, textColor: '#000000', fontSizeBase: 30 }
];

// Carregar logo selecionada
logoUploadInput.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            logoImage = new Image();
            logoImage.onload = () => {
                document.querySelector('.upload-btn').innerText = 'Logo Carregada';
            };
            logoImage.src = event.target.result;
        };
        reader.readAsDataURL(file);
    }
});

function drawCanvas(index, bgImgPath) {
    return new Promise((resolve) => {
        const bgImg = new Image();
        bgImg.onload = () => {
            const canvas = canvases[index];
            const ctx = contexts[index];
            
            // Define o tamanho do canvas para o tamanho da imagem fundo
            canvas.width = bgImg.width;
            canvas.height = bgImg.height;
            
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            
            // Desenha o fundo
            ctx.drawImage(bgImg, 0, 0);
            
            const config = renderConfig[index];
            const companyName = companyNameInput.value.trim();
            const phoneNumber = phoneNumberInput.value.trim();
            
            let logoAvailableHeight = config.logoHeight;
            let currentY = config.logoY;

            // Desenha a logo se existir
            if (logoImage) {
                // Margem interna para a logo respirar
                const padding = config.logoHeight * 0.05; 
                const drawBoxW = config.logoWidth - (padding * 2);
                const drawBoxH = logoAvailableHeight - (padding * 2);
                
                // Preservar aspect ratio da logo
                const ratio = Math.min(drawBoxW / logoImage.width, drawBoxH / logoImage.height);
                const drawWidth = logoImage.width * ratio;
                const drawHeight = logoImage.height * ratio;
                
                // Centraliza no eixo X, e acompanha o Y dimensionado
                const drawX = config.logoX + ((config.logoWidth - drawWidth) / 2);
                const drawY = currentY + padding + ((drawBoxH - drawHeight) / 2);
                
                ctx.drawImage(logoImage, drawX, drawY, drawWidth, drawHeight);
            }
            
            resolve();
        };
        bgImg.onerror = () => {
            const canvas = canvases[index];
            const ctx = contexts[index];
            canvas.width = 800;
            canvas.height = 800;
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(0, 0, 800, 800);
            ctx.fillStyle = '#94a3b8';
            ctx.font = '20px Arial';
            ctx.fillText('Coloque a sua imagem na pasta', 250, 400);
            ctx.fillText(`(Nomeada como ${bgImages[index]})`, 250, 440);
            resolve();
        };
        bgImg.src = bgImages[index]; // Note: bgImages might be loaded via local path URL depending on setup server, working for local files too.
    });
}

generateBtn.addEventListener('click', async () => {
    downloadAllBtn.disabled = true;
    for (let i = 0; i < 3; i++) {
        await drawCanvas(i, bgImages[i]);
    }
    downloadAllBtn.disabled = false;
});

// Download de um canvas específico
document.querySelectorAll('.download-single').forEach(btn => {
    btn.addEventListener('click', function() {
        const canvasId = this.getAttribute('data-canvas');
        const canvas = document.getElementById(canvasId);
        
        const link = document.createElement('a');
        link.download = `promocional_${canvasId}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
    });
});

// Download de todos
downloadAllBtn.addEventListener('click', () => {
    canvases.forEach((canvas, index) => {
        setTimeout(() => {
            const link = document.createElement('a');
            link.download = `promocional_${index + 1}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
        }, index * 500); 
    });
});

// Compartilhar via WhatsApp e outras Redes
// Adiciona botão Compartilhar junto com Baixar dinamicamente no HTML se não existir ainda.
document.querySelectorAll('.canvas-container').forEach(container => {
    if (!container.querySelector('.share-single')) {
        const shareBtn = document.createElement('button');
        shareBtn.className = 'share-single btn secondary';
        shareBtn.innerText = 'Compartilhar';
        shareBtn.style.marginTop = '10px';
        shareBtn.style.marginLeft = '10px';
        
        // Pega qual canvas é baseado no botão de download existente
        const downloadBtn = container.querySelector('.download-single');
        const canvasId = downloadBtn.getAttribute('data-canvas');
        shareBtn.setAttribute('data-canvas', canvasId);
        
        container.appendChild(shareBtn);
        
        shareBtn.addEventListener('click', async function() {
            const canvas = document.getElementById(canvasId);
            canvas.toBlob(async (blob) => {
                const file = new File([blob], `promocional_${canvasId}.png`, { type: 'image/png' });
                if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
                    try {
                        await navigator.share({
                            files: [file],
                            title: 'Imagem Promocional',
                            text: 'Confira nossa nova imagem!'
                        });
                    } catch (err) {
                        console.error('Erro no compartilhamento:', err);
                    }
                } else {
                    alert('Seu navegador/dispositivo não suporta o compartilhamento direto de arquivos. Por favor, baixe a imagem e envie manualmente pelo WhatsApp.');
                }
            }, 'image/png');
        });
    }
});

// Primeira renderização para mostrar estado vazio
window.onload = async () => {
    for (let i = 0; i < 3; i++) {
        await drawCanvas(i, bgImages[i]);
    }
};
