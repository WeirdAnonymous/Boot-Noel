// Bot do minigame do Papai Noel (AutoJs6, Android 7+)
auto.waitFor(); // pede a permissão de acessibilidade
if (!images.requestScreenCapture(false)) {
    toast("Sem permissão de captura de tela");
    exit();
}

var DURACAO = 65000;   // tempo do bot, em ms
var PASSO = 16;        // distância entre os pixels analisados
var TOPO = 0.20;       // abaixo do placar e do cronômetro
var BASE = 0.83;       // logo acima do Papai Noel
var LINHA_DEDO = 0.90; // altura onde o "dedo" arrasta
var ALCANCE = 0.09;    // meia largura do Noel (fração da tela)

toast("Abre o jogo! Começa em 5 segundos");
sleep(5000);

// 1 = ponto, -1 = pedra, 0 = fundo
function tipo(c) {
    var r = colors.red(c), g = colors.green(c), b = colors.blue(c);
    if (r > 150 && g < 70 && b < 80) return 1;              // gorro e doce
    if (b > 205 && g > 200 && r > 140) return 1;            // floco
    if (r > 60 && r < 170 && r - b > 25 && g - b > 8 && r > g) return -1; // pedra
    return 0;
}

var w, h, x = null;
var fim = Date.now() + DURACAO;

while (Date.now() < fim) {
    var img = captureScreen();
    w = img.getWidth();
    h = img.getHeight();
    if (x === null) x = w / 2; // o Noel começa no meio

    var itens = [];
    for (var py = Math.floor(h * TOPO); py < h * BASE; py += PASSO) {
        for (var px = PASSO; px < w - PASSO; px += PASSO) {
            var t = tipo(images.pixel(img, px, py));
            if (t !== 0) itens.push({ x: px, y: py / h, t: t });
        }
    }

    var melhor = x, melhorNota = -1e9;
    var meia = w * ALCANCE;
    for (var cx = meia; cx <= w - meia; cx += w / 30) {
        var nota = -Math.abs(cx - x) / w; // evita andar à toa
        for (var i = 0; i < itens.length; i++) {
            var it = itens[i];
            var dist = Math.abs(it.x - cx);
            var perto = Math.pow(it.y, 4); // o que está embaixo vale mais
            if (it.t === 1 && dist < meia) nota += perto;
            if (it.t === -1 && dist < meia * 1.4 && it.y > 0.55) nota -= 100 * perto;
        }
        if (nota > melhorNota) {
            melhorNota = nota;
            melhor = cx;
        }
    }

    if (Math.abs(melhor - x) > w * 0.02) {
        gesture(60, [x, h * LINHA_DEDO], [melhor, h * LINHA_DEDO]);
        x = melhor;
    } else {
        sleep(20);
    }
}
toast("Bot encerrado");
