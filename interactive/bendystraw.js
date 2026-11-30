const canvas = document.getElementById('graphics')
const ctx = canvas.getContext('2d')

const WIDTH = 750
const HEIGHT = 325
const CX = WIDTH / 2, CY = HEIGHT / 2
const RX = WIDTH * 0.375, RY = HEIGHT * 0.375
const COORD = {
    top:   { x: CX,      y: CY - RY / 2 },
    left:  { x: CX - RX, y: CY },
    bot:   { x: CX,      y: CY + RY / 2 },
    right: { x: CX + RX, y: CY }
}

const NUM_STRAWS = 8
const CHORD_INTERVAL = 128
const BUFFER_SIZE = 248
const BG = '#EFEFEF'
const OUTLINE = '#000000'

const values  = Array.from({ length: NUM_STRAWS }, () => new Float32Array(BUFFER_SIZE))
const current = new Float32Array(NUM_STRAWS)
const target  = new Float32Array(NUM_STRAWS)
let writeIndex = 0
let frameCount = 0
let slew = 0.02

function drawStraw(index) {
    const lerp = (a, b, t) => a + (b - a) * t
    const c = COORD
    const n = index / (NUM_STRAWS - 1)
    const sx = lerp(c.top.x, c.left.x, n),  sy = lerp(c.top.y, c.left.y, n)
    const ex = lerp(c.right.x, c.bot.x, n), ey = lerp(c.right.y, c.bot.y, n)

    ctx.beginPath()
    let capX = 0, capY = 0

    for (let f = 0; f < BUFFER_SIZE; f++) {
        const v = values[index][(f + writeIndex + 1) % BUFFER_SIZE]
        const t = f / (BUFFER_SIZE - 1)
        const x = lerp(sx, ex, t)
        const y = lerp(sy, ey, t) - v * (RY / 2)
        if (f === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y)
        capX = x; capY = y
    }

    const r = 5, border = 2
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    ctx.lineWidth = 2 * r + 2 * border
    ctx.strokeStyle = OUTLINE
    ctx.stroke()

    ctx.lineWidth = 2 * r
    ctx.strokeStyle = BG
    ctx.stroke()

    ctx.beginPath()
    ctx.arc(capX, capY, r + border / 2, 0, Math.PI * 2)
    ctx.lineWidth = border
    ctx.strokeStyle = OUTLINE
    ctx.stroke()
}

let scale = 1

function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.fillStyle = BG
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    for (let i = 0; i < NUM_STRAWS; i++) drawStraw(i)
}

const tick = () => {
    if (++frameCount >= CHORD_INTERVAL) canvas.click()

    writeIndex = (writeIndex + 1) % BUFFER_SIZE
    for (let i = 0; i < NUM_STRAWS; i++) {
        current[i] += (target[i] - current[i]) * slew
        values[i][writeIndex] = current[i]
    }

    draw()
    requestAnimationFrame(tick)
}

canvas.addEventListener('click', () => {
    for (let i = 0; i < NUM_STRAWS; i++) {
        target[i] = Math.random() * 2 - 1
    }
    frameCount = 0
    slew = Math.random() * 0.1
})

resize()
canvas.click()
tick()

function resize() {
    const dpr = window.devicePixelRatio || 1
    const rect = canvas.getBoundingClientRect()
    canvas.width = Math.round(rect.width * dpr)
    canvas.height = Math.round(rect.height * dpr)
    scale = canvas.width / WIDTH
}

window.addEventListener('resize', resize)

