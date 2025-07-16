console.log("sketch.js carregado via Vite!");
/*
===========================================================
                 SONIC-STYLE GAME - UFRN / ECT
===========================================================
Autores: André Paiva & Nathan Moura
Trabalho de: Lógica de Programação
Data: 08/07/2025
===========================================================
*/

// 1. --- VARIÁVEIS GLOBAIS ---

// 1.1. Estados do jogo
let gameState = "LOGO_SEQUENCE"
let transitionAlpha = 0
let transitionDirection = 0 // 0 = no transition, 1 = fade out, -1 = fade in
let nextState = ""
let isPaused = false

// 1.2. Atos e Boss
let currentAct = 1
let actEndReached = false
let actTransitionActive = false

// Boss battle
let bossActive = false
let bossHealth = 3
let currentMathQuestion = null
let userAnswer = ""
let answerCorrect = null
let bossHitTimer = 0
let showVictoryScreen = false
let victoryStartTime = 0

// Easter Egg (keyCodes)
const konamiSequence = [
    38, // ↑
    38, // ↑
    40, // ↓
    40, // ↓
    37, // ←
    39, // →
    37, // ←
    39, // →
    66, // B
    65 // A
]
let konamiProgress = 0
let isMarioMode = false

// Váriaveis de Som
let menuMusic, gameplayMusic, segaAudio
let jumpSound, coinSound
let currentMusic = null
let musicVolume = 0.3
let sfxVolume = 0.5
let audioInitialized = false

// Sequência de logos no começo
const logoImages = {}
let currentLogoIndex = 0
let logoStartTime = 0
const logoDisplayDuration = 3000 // 3 seconds for non-audio logos
let audioFinished = false
const logoNames = ["sega", "ufrn", "ect", "noyevel"]

// Level intro variables
let levelIntroStartTime = 0
const levelIntroDisplayDuration = 3000

// Menu variables
let menuButtons = []
let selectedButton = 0
const backgroundOffset = 0
let rings = []
let particles = []
let parallaxOffsetX = 0

// Sprite variables
let sonicSpritesheet
let sonicSprites = {}
let currentAnimation = "idle"
let animationFrame = 0
const animationSpeed = 0.1
const spriteScale = 1

// Palheta de cores do sonic
const SONIC_BLUE = "#0066ff"
const SONIC_YELLOW = "#ffcc00"
const SONIC_RED = "#ff3333"
const DARK_BLUE = "#003399"
const WHITE = "#ffffff"

// Game variables
const camera = {
    x: 0,
    y: 0
}

// Personagem Principal (Sonic)
let sonicX = 100
let sonicY = 300
let sonicSpeed = 0
let sonicGrounded = true
let sonicDirection = 1
let sonicVelocityY = 0
let sonicLives = 3
let sonicRings = 0
let sonicScore = 0

// Variavéis de jogos
let gameTimer = 0
let gameStartTime = 0
let sonicInvulnerable = false
let invulnerabilityTimer = 0
let isHit = false

// Físicas
const gravity = 0.35
const jumpStrength = -11

// Aceleração
const maxSpeed = 5.5
const acceleration = 0.7
const friction = 0.9

// Geração de níveis
const levelWidth = 8000 // Largura máxima do mundo
const levelHeight = 800 // Altura máxima do mundo

// Variáveis dos níveis
let platforms = [] // Array com plataformas
let spikes = [] // Array com espinhos
let enemies = [] // Array dos inimigos
let crabs = [] // Array de caranguejos
let gameRings = [] // Array com os aneis que o sonic coleta
let waterAreas = [] // Áreas de água
let abysses = [] // Áreas de abismos
let scatteredRings = [] // Anéis que veio do dano do sonic

// Projéteis que os inimigos soltam
let projectiles = []

// Interação do mouse
const mouseX = 0
const mouseY = 0

let mouseOverButton = -1

// Função que carrega todos os arquivos que vamos precisar para rodar o código
function preload() {
    // Carrrega a imagem com os sprites do sonic
    sonicSpritesheet = loadImage("public/sonic-spritesheet.png")

    // Carrega as logos que são exibidas no começo
    logoImages.sega = loadImage("public/sega.png")
    logoImages.ufrn = loadImage("public/ufrn.png")
    logoImages.ect = loadImage("public/ect.png")
    logoImages.noyevel = loadImage("public/noyevel-black.png")

    // Carrega a imagem do boss
    bossImage = loadImage("public/sigaa-logo.png")

    // Carrega a imagem com os sprites do mario
    marioSpritesheet = loadImage("public/mario-spritesheet.png")

    // Carrega os sons que tem no jogo
    segaAudio = loadSound("public/sega.mp3")
    menuMusic = loadSound("public/menu.mp3")
    gameplayMusic = loadSound("public/fase.mp3")
    jumpSound = loadSound("public/jump.mp3")
    coinSound = loadSound("public/coin.mp3")

    // Aqui carrega apenas efeitos sonoros do boss
    correctSound = loadSound("public/correct.mp3")
    incorrectSound = loadSound("public/incorrect.mp3")
    bossHitSound = loadSound("public/bosshit.mp3")
}

const width = 1200 // Largura do jogo
const height = 800 // Altura do jogo

// Inicia o jogo
function setup() {
    createCanvas(width, height)

    // Inicializa configurações de áudio
    initializeAudio()

    // Inicializa as animações de sprite
    initializeSonicSprites()
    initializeMarioSprites()

    // Inicializa os botões do menu
    initializeMenuButtons()

    // Inicializa eventos em background
    initializeRings()
    initializeParticles()

    // Chama uma função quando o audio da sega termina de tocar
    segaAudio.onended(onSegaAudioEnded)

    // Start logo sequence
    logoStartTime = millis()
}

function initializeAudio() {
    // Define os volumes do inicio do jogo
    if (segaAudio) segaAudio.setVolume(sfxVolume)
    if (menuMusic) {
        // Se estiver no menu, toca a música do menu em loop
        menuMusic.setVolume(musicVolume)
        menuMusic.setLoop(true)
    }
    if (gameplayMusic) {
        // Se estiver no jogo, toca a música do menu em loop
        gameplayMusic.setVolume(musicVolume)
        gameplayMusic.setLoop(true)
    }
    // Se pular, ele toca o efeito sonoro de pulo
    if (jumpSound) jumpSound.setVolume(sfxVolume)
    // Se coletar moedas, ele toca o efeito de moeda
    if (coinSound) coinSound.setVolume(sfxVolume)

    // Uma variavel para controle no playMusic e playSoundEffect
    audioInitialized = true
}

function playMusic(musicTrack) {
    if (!audioInitialized) return

    // Para a música atual se estiver tocando
    if (currentMusic && currentMusic.isPlaying()) {
        currentMusic.stop()
    }

    // Começa uma música nova
    if (musicTrack && !musicTrack.isPlaying()) {
        musicTrack.play()
        currentMusic = musicTrack
    }
}

function stopAllMusic() {
    if (menuMusic && menuMusic.isPlaying()) menuMusic.stop()
    if (gameplayMusic && gameplayMusic.isPlaying()) gameplayMusic.stop()
    currentMusic = null
}

function playSoundEffect(sound) {
    if (!audioInitialized || !sound) return
    if (sound.isPlaying()) {
        sound.stop()
    }
    sound.play()
}

function draw() {
    // Handle continuous key presses
    if (gameState === "PLAY_GAME") {
        handleGameInput()
    }

    // Update mouse hover detection
    updateMouseHover()

    // Handle transitions
    if (transitionDirection !== 0) {
        handleTransition()
    }

    // Draw current screen
    switch (gameState) {
        case "LOGO_SEQUENCE":
            drawLogoSequence()
            break
        case "LEVEL_INTRO":
            drawLevelIntro()
            break
        case "MAIN_MENU":
            drawMainMenu()
            break
        case "PLAY_GAME":
            drawPlayGame()
            break
        case "GAME_OVER":
            drawGameOver()
            break
        case "CREDITS":
            drawCredits()
            break
        case "CONTROLS":
            drawControls()
            break
        case "SETTINGS":
            drawSettings()
            break
    }

    // Update sprite animations
    updateSpriteAnimation()

    // Draw transition overlay
    if (transitionAlpha > 0) {
        fill(0, 0, 0, transitionAlpha)
        rect(0, 0, width, height)
    }
}

function handleGameInput() {
    // Não processa nenhum input se o jogo estiver pausado
    if (isPaused || (bossActive && currentMathQuestion && answerCorrect === null)) {
        return
    }

    // Movimento lateral
    if (keyIsDown(LEFT_ARROW)) {
        sonicSpeed = max(sonicSpeed - acceleration, -maxSpeed)
        sonicDirection = -1
        if (sonicGrounded) currentAnimation = "running"
    } else if (keyIsDown(RIGHT_ARROW)) {
        sonicSpeed = min(sonicSpeed + acceleration, maxSpeed)
        sonicDirection = 1
        if (sonicGrounded) currentAnimation = "running"
    }

    // Pulo com tecla A (keycode 65)
    if (keyIsDown(65) && sonicGrounded) {
        sonicVelocityY = jumpStrength
        sonicGrounded = false
        currentAnimation = "jumping"
        // Toca efeito sonoro
        playSoundEffect(jumpSound)
    }
}

function drawLogoSequence() {
    // Plano de fundo das telas das logos, no caso preto
    background(0)

    // Checa se já pode avançar para a próxima logo
    const currentTime = millis()
    const elapsed = currentTime - logoStartTime

    let shouldAdvance = false

    if (currentLogoIndex === 0) {
        // SEGA logo - aguarda o audio tocar para avançar
        shouldAdvance = audioFinished
    } else {
        // Outras logos, avança quando passar o tempo minimo de exibição
        shouldAdvance = elapsed >= logoDisplayDuration
    }

    if (shouldAdvance) {
        currentLogoIndex++
        logoStartTime = currentTime
        audioFinished = false

        // Checa se todas as logos já foram exibidas
        if (currentLogoIndex >= logoNames.length) {
            startTransition("MAIN_MENU")
            return
        }
    }

    // Desenha a logo atual
    if (currentLogoIndex < logoNames.length) {
        const logoName = logoNames[currentLogoIndex]
        const logo = logoImages[logoName]

        if (logo) {
            // Calcula o tamanho da logo e da posição
            const maxWidth = width * 0.6
            const maxHeight = height * 0.6

            let logoWidth = logo.width
            let logoHeight = logo.height

            // Escala a logo dependendo da proporção
            const scaleX = maxWidth / logoWidth
            const scaleY = maxHeight / logoHeight
            const scale = min(scaleX, scaleY) // Retorna o valor minimo entre eles

            logoWidth *= scale
            logoHeight *= scale

          // Posição final da logo
            const logoX = (width - logoWidth) / 2
            const logoY = (height - logoHeight) / 2

            // Efeito de fade in
            let alpha = 255
            if (elapsed < 500) {
                alpha = map(elapsed, 0, 500, 0, 255)
            }

            tint(255, alpha)
            image(logo, logoX, logoY, logoWidth, logoHeight)
            noTint()

            // Play SEGA audio when SEGA logo appears
            if (currentLogoIndex === 0 && !segaAudio.isPlaying() && !audioFinished) {
                segaAudio.play()
            }
        }
    }

    // Instrução para pular
    fill(255, 128)
    textAlign(CENTER, BOTTOM)
    textSize(16)
    text("Pressione qualquer tecla para pular", width / 2, height - 20)
}

function drawLevelIntro() {
    // Gradiente do plano de fundo
    let startColor, endColor

    switch (currentAct) {
        case 1:
            startColor = color("#87CEEB") // Light blue
            endColor = color("#4682B4") // Steel blue
            break
        case 2:
            startColor = color("#FFD700") // Gold
            endColor = color("#FF8C00") // Dark orange
            break
        case 3:
            startColor = color("#FF6347") // Tomato
            endColor = color("#8B0000") // Dark red
            break
        default:
            startColor = color("#87CEEB")
            endColor = color("#4682B4")
    }

    for (let i = 0; i <= height; i++) {
        const inter = map(i, 0, height, 0, 1)
        const c = lerpColor(startColor, endColor, inter)
        stroke(c)
        line(0, i, width, i)
    }

    // Zone title
    fill(SONIC_BLUE)
    textAlign(CENTER, CENTER)
    textSize(64)
    textStyle(BOLD)
    text("ECT ZONE", width / 2, height / 2 - 50)

    fill(SONIC_YELLOW)
    textSize(48)
    text("ATO " + currentAct, width / 2, height / 2 + 20)

    // Descrição do ato
    fill(255)
    textSize(24)
    let actDescription

    switch (currentAct) {
        case 1:
            actDescription = "Corredor do Caos Acadêmico!"
            break
        case 2:
            actDescription = "Labirinto da Secretaria Perdida!"
            break
        case 3:
            actDescription = "Campos do Conhecimento!"
            break
        default:
            actDescription = ""
    }

    text(actDescription, width / 2, height / 2 + 80)

    // Reseta as flags de transições dos atos
    actTransitionActive = false
    actEndReached = false

    // Checa se a intro já passou
    const elapsed = millis() - levelIntroStartTime
    if (elapsed >= levelIntroDisplayDuration) {
        // Inicia o nivel e inicia o jogo
        generateLevel()
        resetSonic()
        gameState = "PLAY_GAME"
        // Começa a tocar a soundtrack de gameplay
        playMusic(gameplayMusic)
    }
}

function drawPlayGame() {
    // Draw parallax background first
    drawParallaxBackground(camera.x)

    // Só atualiza o jogo se ele não estiver pausado
    if (!isPaused) {
        // Atualiza a logica do jogo
        updateGame()

        // Atualiza a camera
        updateCamera()
    }

    // Draw level elements (platforms, enemies, etc.)
    drawLevel()

    // Draw Sonic
    drawSonic()

    // Draw enemies and hazards
    drawEnemies()
    drawProjectiles()

    // Draw act end marker if in Act 1 or 2
    if (currentAct < 3) {
        drawActEndMarker()
    }

    // Draw boss if in Act 3
    if (currentAct === 3 && bossActive) {
        drawBoss()
    }

    // Draw UI on top of everything
    drawUI()

    // Draw victory screen if boss defeated
    if (showVictoryScreen) {
        drawVictoryScreen()
    }

    // Draw pause screen if paused
    if (isPaused) {
        drawPauseScreen()
    }

    // Draw math question if active
    if (bossActive && currentMathQuestion && answerCorrect === null) {
        drawMathQuestion()
    }
}

function drawGameOver() {
    background(0)

    fill(SONIC_RED)
    textAlign(CENTER, CENTER)
    textSize(64)
    textStyle(BOLD)
    text("GAME OVER", width / 2, height / 2 - 50)

    fill(WHITE)
    textSize(24)
    text("Press R to restart or ESC for menu", width / 2, height / 2 + 50)
}

function generateLevel() {
    // Arrays com os dados do nível
    platforms = []
    spikes = []
    enemies = []
    crabs = []
    gameRings = []
    waterAreas = []
    abysses = []

    // Ajusta a dificuldade com base no ato que o usuário está
    let difficultyMultiplier = 1
    let gapFrequency = 0.15
    let waterFrequency = 0.15
    let heightChangeFrequency = 0.2
    let maxHeightChange = 60
    let enemySpeedMultiplier = 1
    let enemySizeMultiplier = 1

    // Act-specific adjustments
    switch (currentAct) {
        case 1:
            // Act 1 - Base difficulty
            break
        case 2:
            // Act 2 - Increased difficulty
            difficultyMultiplier = 1.5
            gapFrequency = 0.25
            waterFrequency = 0.2
            heightChangeFrequency = 0.3
            maxHeightChange = 80
            enemySpeedMultiplier = 1.3
            enemySizeMultiplier = 1.2
            break
        case 3:
            // Act 3 - Highest difficulty
            difficultyMultiplier = 2
            gapFrequency = 0.35
            waterFrequency = 0.25
            heightChangeFrequency = 0.4
            maxHeightChange = 100
            enemySpeedMultiplier = 1.6
            enemySizeMultiplier = 1.4
            break
    }

    const segmentWidth = 120 // Largura do segmento
    const baseGroundHeight = 600 // Altura-base do chão
    let currentGroundHeight = baseGroundHeight 
    const minPlatformGapHorizontal = 60 // Min horizontal gap between floating platforms
    const minPlatformGapVertical = 50 // Min vertical gap between floating platforms

    const platformPositions = [] // For overlap checks of any platform type

    let x = 0
    while (x < levelWidth) {
        const segmentProgress = x / levelWidth
        let segmentType
        const currentSegmentWidth = random(100, 150) // Variable segment width for more natural terrain

        // More varied segment type distribution with act-based difficulty
        if (segmentProgress < 0.1) {
            // Initial flat area for player to get started
            segmentType = "normal"
        } else {
            // Random segment type based on act difficulty
            const rand = random()
            if (rand < gapFrequency * difficultyMultiplier && x > 500) {
                segmentType = "gap"
            } else if (rand < gapFrequency * difficultyMultiplier + waterFrequency && x > 800) {
                segmentType = "water"
            } else if (rand < gapFrequency * difficultyMultiplier + waterFrequency + heightChangeFrequency) {
                segmentType = "height_change"
            } else {
                segmentType = "normal"
            }
        }

        // Ensure first segment is always normal ground
        if (x === 0) {
            segmentType = "normal"
        }

        // Create occasional flat rest areas (less frequent in higher acts)
        if (x % (2000 - currentAct * 300) < 300 && x > 1000) {
            segmentType = "normal"
        }

        if (segmentType === "gap") {
            // Gap width increases with act
            const gapWidth = random(60, 80 + currentAct * 20)
            abysses.push({
                x: x,
                width: gapWidth,
            })
            x += gapWidth // Advance x by the width of the gap
            continue // Skip platform generation for this segment
        }

        // Common properties for ground/ramp platforms
        const platformBase = {
            x: x,
            width: currentSegmentWidth + 10, // Overlap slightly to avoid micro-gaps
            type: "ground", // Default to ground
        }

        if (segmentType === "water") {
            platformBase.y = currentGroundHeight
            platformBase.height = levelHeight - currentGroundHeight
            platforms.push({
                ...platformBase
            })
            platformPositions.push({
                x: platformBase.x,
                y: platformBase.y,
                width: platformBase.width,
                height: 30
            })

            waterAreas.push({
                x: x,
                y: currentGroundHeight + 5, // Water surface 5px below ground
                width: currentSegmentWidth,
                height: 55 + currentAct * 10, // Water depth increases with act
            })
        } else if (segmentType === "height_change") {
            const previousGroundHeight = currentGroundHeight

            // Create more dramatic height changes based on act
            if (random() < 0.3) {
                currentGroundHeight = constrain(
                    currentGroundHeight + random(-maxHeightChange * 1.5, maxHeightChange * 1.5),
                    450 - currentAct * 20, // Lower minimum height in higher acts
                    650 + currentAct * 20, // Higher maximum height in higher acts
                )
            } else {
                currentGroundHeight = constrain(
                    currentGroundHeight + random(-maxHeightChange, maxHeightChange),
                    480 - currentAct * 10,
                    620 + currentAct * 10,
                )
            }

            platformBase.y = min(previousGroundHeight, currentGroundHeight)
            platformBase.height = levelHeight - min(previousGroundHeight, currentGroundHeight)
            platformBase.type = "ramp"
            platformBase.y1 = previousGroundHeight // Start height of the slope
            platformBase.y2 = currentGroundHeight // End height of the slope
            platforms.push({
                ...platformBase
            })
            platformPositions.push({
                x: platformBase.x,
                y: currentGroundHeight,
                width: platformBase.width,
                height: 30
            }) // Use end height for future checks
        } else {
            // Normal ground
            platformBase.y = currentGroundHeight
            platformBase.height = levelHeight - currentGroundHeight
            platforms.push({
                ...platformBase
            })
            platformPositions.push({
                x: platformBase.x,
                y: platformBase.y,
                width: platformBase.width,
                height: 30
            })
        }
        x += currentSegmentWidth
    }

    // Generate floating platforms - number increases with act
    const floatingPlatforms = []
    const numFloatingPlatforms = 40 + currentAct * 10
    for (let i = 0; i < numFloatingPlatforms; i++) {
        let attempts = 0
        let validPosition = false
        let newPlatformData

        while (!validPosition && attempts < 50) {
            const platX = random(100, levelWidth - 200) // Start further in
            const platY = random(280 - currentAct * 20, 520) // Wider Y range in higher acts
            const platWidth = random(80, 160) // Wider platforms sometimes

            newPlatformData = {
                x: platX,
                y: platY,
                width: platWidth,
                height: 25,
                type: "platform"
            }
            validPosition = true

            for (const existing of platformPositions) {
                if (
                    platX < existing.x + existing.width + minPlatformGapHorizontal &&
                    platX + platWidth + minPlatformGapHorizontal > existing.x &&
                    platY < existing.y + existing.height + minPlatformGapVertical &&
                    platY + 25 + minPlatformGapVertical > existing.y
                ) {
                    validPosition = false
                    break
                }
            }

            if (validPosition) {
                let isReachable = false
                // Check reachability from *any* previously placed platform (ground or floating)
                const allPlatformsForReachCheck = [
                    ...platforms.filter((p) => p.type === "ground" || p.type === "ramp" || p.type === "platform"),
                ]
                if (allPlatformsForReachCheck.length === 0 && floatingPlatforms.length === 0) {
                    // If it's the very first platform overall
                    isReachable = true
                } else {
                    for (const existing of allPlatformsForReachCheck) {
                        let existingSurfY = existing.y
                        if (existing.type === "ramp") existingSurfY = (existing.y1 + existing.y2) / 2

                        const horizontalDist = Math.abs(platX + platWidth / 2 - (existing.x + existing.width / 2))
                        const verticalDiff = existingSurfY - platY // Positive if new platform is higher

                        // Jump distance increases slightly with act
                        const maxJumpDist = 200 + currentAct * 20

                        if (horizontalDist < maxJumpDist) {
                            // Max horizontal distance for a jump
                            if (verticalDiff >= -30 && verticalDiff < 100 + currentAct * 10) {
                                // Can jump higher in later acts
                                isReachable = true
                                break
                            } else if (verticalDiff < -30 && Math.abs(verticalDiff) < 180 + currentAct * 20) {
                                // Can drop further in later acts
                                isReachable = true
                                break
                            }
                        }
                    }
                }
                if (!isReachable && allPlatformsForReachCheck.length > 0) {
                    validPosition = false
                }
            }
            attempts++
        }

        if (validPosition) {
            platforms.push(newPlatformData)
            platformPositions.push({
                x: newPlatformData.x,
                y: newPlatformData.y,
                width: newPlatformData.width,
                height: 25
            }) // Add to general positions
            floatingPlatforms.push(newPlatformData) // Specific list for enemy placement
        }
    }

    // Generate spikes - number increases with act
    const maxSpikes = Math.floor(levelWidth / (300 - currentAct * 50))
    for (let i = 0; i < maxSpikes; i++) {
        const suitablePlatforms = platforms.filter((p) => (p.type === "ground" || p.type === "ramp") && p.width > 50)
        if (suitablePlatforms.length > 0) {
            const platform = random(suitablePlatforms)
            const spikeX = platform.x + random(20, platform.width - 45)
            let validSpikePosition = true
            for (const existingSpike of spikes) {
                // Spikes can be closer together in higher acts
                if (abs(spikeX - existingSpike.x) < 120 - currentAct * 20) {
                    validSpikePosition = false
                    break
                }
            }
            if (validSpikePosition) {
                let spikeY = platform.y
                if (platform.type === "ramp") {
                    // Place spike on the slope correctly
                    const progressOnRamp = (spikeX - platform.x) / platform.width
                    // Interpola suavemente 2 valores, nesse caso ele calcula o Y dele.
                    spikeY = lerp(platform.y1, platform.y2, progressOnRamp)
                }
                // Spikes get bigger in higher acts
                const spikeSize = 25 + (currentAct - 1) * 5
                spikes.push({
                    x: spikeX,
                    y: spikeY - spikeSize,
                    width: spikeSize,
                    height: spikeSize
                })
            }
        }
    }

    // Generate enemies on floating platforms - number increases with act
    const maxEnemies = Math.min(15 + currentAct * 5, floatingPlatforms.length)
    const availableFloatingPlatforms = [...floatingPlatforms]
    for (let i = 0; i < maxEnemies; i++) {
        if (availableFloatingPlatforms.length > 0) {
            const platformIndex = floor(random(availableFloatingPlatforms.length))
            const platform = availableFloatingPlatforms.splice(platformIndex, 1)[0]

            // Enemies get bigger and shoot faster in higher acts
            const enemySize = 30 * enemySizeMultiplier

            enemies.push({
                x: platform.x + platform.width / 2,
                y: platform.y - enemySize - 5,
                width: enemySize,
                height: enemySize,
                lastShot: 0,
                shootInterval: random(4000 - currentAct * 500, 6000 - currentAct * 500), // Faster shooting in higher acts
                act: currentAct, // Store which act this enemy belongs to
            })
        }
    }

    // Generate crabs on ground/ramp platforms - number increases with act
    const maxCrabs = Math.floor(levelWidth / (300 - currentAct * 50))
    for (let i = 0; i < maxCrabs; i++) {
        const suitableCrabPlatforms = platforms.filter((p) => (p.type === "ground" || p.type === "ramp") && p.width > 60)
        if (suitableCrabPlatforms.length > 0) {
            const platform = random(suitableCrabPlatforms)
            const crabX = platform.x + random(15, platform.width - 40)
            let validCrabPos = true
            for (const existingCrab of crabs) {
                // Crabs can be closer together in higher acts
                if (dist(crabX, platform.y, existingCrab.x, existingCrab.platformY) < 150 - currentAct * 20) {
                    validCrabPos = false
                    break
                }
            }
            if (validCrabPos) {
                let crabY = platform.y
                const platformSurfaceX = platform.x
                const platformSurfaceWidth = platform.width

                if (platform.type === "ramp") {
                    const progressOnRamp = (crabX - platform.x) / platform.width
                    crabY = lerp(platform.y1, platform.y2, progressOnRamp)
                }

                // Crabs get bigger and faster in higher acts
                const crabWidth = 25 * enemySizeMultiplier
                const crabHeight = 20 * enemySizeMultiplier

                crabs.push({
                    x: crabX,
                    y: crabY - crabHeight, // Crab stands on surface
                    width: crabWidth,
                    height: crabHeight,
                    direction: random([-1, 1]),
                    speed: random(0.8, 1.5) * enemySpeedMultiplier, // Faster crabs in higher acts
                    platformX: platform.x, // Store original platform start for patrol logic
                    platformY: crabY, // Actual surface Y
                    platformWidth: platform.width, // Original platform width
                    act: currentAct, // Store which act this crab belongs to
                })
            }
        }
    }

    // Add boss platform in Act 3
    if (currentAct === 3) {
        // Create a special platform for the boss near the end of the level
        const bossX = levelWidth - 500
        const bossY = 500
        const bossWidth = 300

        platforms.push({
            x: bossX - bossWidth / 2,
            y: bossY,
            width: bossWidth,
            height: levelHeight - bossY,
            type: "ground",
        })

        // Clear any obstacles near the boss
        spikes = spikes.filter((spike) => spike.x < bossX - bossWidth || spike.x > bossX + bossWidth)

        enemies = enemies.filter((enemy) => enemy.x < bossX - bossWidth || enemy.x > bossX + bossWidth)

        crabs = crabs.filter((crab) => crab.x < bossX - bossWidth || crab.x > bossX + bossWidth)

        waterAreas = waterAreas.filter((water) => water.x < bossX - bossWidth || water.x > bossX + bossWidth)
    }

    generateReachableRings()
}

function generateReachableRings() {
    gameRings = []
    const ringPositions = [] // To check spacing

    // Place rings on platforms
    for (const platform of platforms) {
        let platformSurfaceY = platform.y
        let ringsOnThisPlatform = 0

        // More rings based on platform type and width
        if (platform.type === "ramp") {
            ringsOnThisPlatform = random(2, 5) // More rings on ramps
        } else if (platform.type === "ground") {
            ringsOnThisPlatform = random(3, 6) // Even more rings on ground

            // Occasionally create ring patterns on longer ground platforms
            if (platform.width > 200 && random() < 0.4) {
                createRingPattern(platform, ringPositions)
                continue // Skip normal ring placement for this platform
            }
        } else {
            // Floating platform
            ringsOnThisPlatform = random(2, 4) // More rings on floating platforms
        }

        if (platform.type === "ramp") {
            // Place rings along the slope of the ramp
            for (let i = 0; i < ringsOnThisPlatform; i++) {
                const progressOnRamp = (i + 1) / (ringsOnThisPlatform + 1) // Distribute along ramp
                const ringX = platform.x + platform.width * progressOnRamp
                const ringYOnSlope = lerp(platform.y1, platform.y2, progressOnRamp)
                // Rings 15-30px above ramp surface. Sonic's sprite height ~45px.
                const finalRingY = ringYOnSlope - random(15, 30)

                if (checkRingSpacing(ringX, finalRingY, ringPositions, 30)) {
                    gameRings.push({
                        x: ringX,
                        y: finalRingY,
                        collected: false,
                        rotation: 0
                    })
                    ringPositions.push({
                        x: ringX,
                        y: finalRingY
                    })
                }
            }
            continue // Move to next platform
        } else {
            platformSurfaceY = platform.y

            for (let i = 0; i < ringsOnThisPlatform; i++) {
                const ringX = platform.x + random(15, platform.width - 15)
                let ringYOffset = random(15, 30) // Default for floating platforms
                if (platform.type === "ground") {
                    ringYOffset = random(5, 25) // Lower for ground platforms, some collectible by running
                }
                const finalRingY = platformSurfaceY - ringYOffset

                if (checkRingSpacing(ringX, finalRingY, ringPositions, 30)) {
                    gameRings.push({
                        x: ringX,
                        y: finalRingY,
                        collected: false,
                        rotation: 0
                    })
                    ringPositions.push({
                        x: ringX,
                        y: finalRingY
                    })
                }
            }
        }
    }

    // Add floating rings (not directly on platforms)
    for (let i = 0; i < 30; i++) {
        // Doubled from 15 to 30
        let attempts = 0
        let validRingPos = false
        let ringX, ringY

        while (!validRingPos && attempts < 30) {
            ringX = random(100, levelWidth - 100)
            ringY = random(200, 500) // Y range for floating rings
            let isReachable = false

            for (const platform of platforms) {
                let platSurfY = platform.y
                if (platform.type === "ramp") platSurfY = (platform.y1 + platform.y2) / 2

                const horizontalDist = Math.abs(ringX - (platform.x + platform.width / 2))
                const verticalDiff = platSurfY - ringY // Positive if ring is above platform

                if (horizontalDist < 180) {
                    // Increased from 150
                    if (verticalDiff >= 0 && verticalDiff < 100) {
                        // Increased from 80
                        // Ring above, up to 100px
                        isReachable = true
                        break
                    } else if (verticalDiff < 0 && Math.abs(verticalDiff) < 80) {
                        // Increased from 70
                        // Ring below, up to 80px
                        isReachable = true
                        break
                    }
                }
            }

            if (isReachable && checkRingSpacing(ringX, ringY, ringPositions, 40)) {
                validRingPos = true
            }
            attempts++
        }

        if (validRingPos) {
            gameRings.push({
                x: ringX,
                y: ringY,
                collected: false,
                rotation: 0
            })
            ringPositions.push({
                x: ringX,
                y: ringY
            })
        }
    }

    // Create some special ring formations
    createSpecialRingFormations(ringPositions)
}

// Create special ring patterns on platforms
function createRingPattern(platform, ringPositions) {
    const patternType = floor(random(4))
    const platformY = platform.y
    const startX = platform.x + 30
    const endX = platform.x + platform.width - 30
    const width = endX - startX

    switch (patternType) {
        case 0: // Arc pattern
            const arcHeight = random(40, 70)
            const numRings = floor(width / 25)
            for (let i = 0; i < numRings; i++) {
                const progress = i / (numRings - 1)
                const ringX = startX + width * progress
                // Create arc shape using sin function
                const ringY = platformY - arcHeight * sin(PI * progress) - 10

                if (checkRingSpacing(ringX, ringY, ringPositions, 25)) {
                    gameRings.push({
                        x: ringX,
                        y: ringY,
                        collected: false,
                        rotation: 0
                    })
                    ringPositions.push({
                        x: ringX,
                        y: ringY
                    })
                }
            }
            break

        case 1: // Zigzag pattern
            const zigHeight = random(20, 40)
            const numZigs = floor(width / 40)
            for (let i = 0; i < numZigs; i++) {
                const progress = i / numZigs
                const ringX = startX + width * progress
                // Alternate up and down
                const ringY = platformY - 20 - (i % 2 === 0 ? zigHeight : 0)

                if (checkRingSpacing(ringX, ringY, ringPositions, 25)) {
                    gameRings.push({
                        x: ringX,
                        y: ringY,
                        collected: false,
                        rotation: 0
                    })
                    ringPositions.push({
                        x: ringX,
                        y: ringY
                    })
                }
            }
            break

        case 2: // Vertical stack
            const stackX = startX + width / 2
            const stackHeight = random(3, 5)
            for (let i = 0; i < stackHeight; i++) {
                const ringY = platformY - 20 - i * 25

                if (checkRingSpacing(stackX, ringY, ringPositions, 25)) {
                    gameRings.push({
                        x: stackX,
                        y: ringY,
                        collected: false,
                        rotation: 0
                    })
                    ringPositions.push({
                        x: stackX,
                        y: ringY
                    })
                }
            }
            break

        case 3: // Straight line
            const lineHeight = random(20, 40)
            const numLine = floor(width / 30)
            for (let i = 0; i < numLine; i++) {
                const progress = i / (numLine - 1)
                const ringX = startX + width * progress
                const ringY = platformY - lineHeight

                if (checkRingSpacing(ringX, ringY, ringPositions, 25)) {
                    gameRings.push({
                        x: ringX,
                        y: ringY,
                        collected: false,
                        rotation: 0
                    })
                    ringPositions.push({
                        x: ringX,
                        y: ringY
                    })
                }
            }
            break
    }
}

// Create special ring formations in the level
function createSpecialRingFormations(ringPositions) {
    // Create 3-5 special formations
    const numFormations = floor(random(3, 6))

    for (let f = 0; f < numFormations; f++) {
        // Find a suitable location
        let attempts = 0
        let validLocation = false
        let formationX, formationY

        while (!validLocation && attempts < 30) {
            formationX = random(300, levelWidth - 300)
            formationY = random(200, 450)

            // Check if there's space for a formation
            let hasSpace = true
            for (const pos of ringPositions) {
                if (dist(formationX, formationY, pos.x, pos.y) < 150) {
                    hasSpace = false
                    break
                }
            }

            if (hasSpace) {
                validLocation = true
            }
            attempts++
        }

        if (validLocation) {
            const formationType = floor(random(3))

            switch (formationType) {
                case 0: // Circle formation
                    const radius = random(30, 50)
                    const numRings = floor(random(6, 10))

                    for (let i = 0; i < numRings; i++) {
                        const angle = (i / numRings) * TWO_PI
                        const ringX = formationX + cos(angle) * radius
                        const ringY = formationY + sin(angle) * radius

                        if (checkRingSpacing(ringX, ringY, ringPositions, 25)) {
                            gameRings.push({
                                x: ringX,
                                y: ringY,
                                collected: false,
                                rotation: 0
                            })
                            ringPositions.push({
                                x: ringX,
                                y: ringY
                            })
                        }
                    }
                    break

                case 1: // Diamond formation
                    const size = random(30, 50)
                    const points = [{
                            x: formationX,
                            y: formationY - size
                        }, // Top
                        {
                            x: formationX + size,
                            y: formationY
                        }, // Right
                        {
                            x: formationX,
                            y: formationY + size
                        }, // Bottom
                        {
                            x: formationX - size,
                            y: formationY
                        }, // Left
                    ]

                    for (const point of points) {
                        if (checkRingSpacing(point.x, point.y, ringPositions, 25)) {
                            gameRings.push({
                                x: point.x,
                                y: point.y,
                                collected: false,
                                rotation: 0
                            })
                            ringPositions.push({
                                x: point.x,
                                y: point.y
                            })
                        }
                    }
                    break

                case 2: // S-curve
                    const curveWidth = random(80, 120)
                    const numCurveRings = floor(random(8, 12))

                    for (let i = 0; i < numCurveRings; i++) {
                        const progress = i / (numCurveRings - 1)
                        const ringX = formationX + curveWidth * (progress - 0.5)
                        // S-curve using sin function
                        const ringY = formationY + 40 * sin(progress * TWO_PI)

                        if (checkRingSpacing(ringX, ringY, ringPositions, 25)) {
                            gameRings.push({
                                x: ringX,
                                y: ringY,
                                collected: false,
                                rotation: 0
                            })
                            ringPositions.push({
                                x: ringX,
                                y: ringY
                            })
                        }
                    }
                    break
            }
        }
    }
}

// Helper function for ring spacing
function checkRingSpacing(x, y, existingRings, minSpacing) {
    for (const existing of existingRings) {
        if (dist(x, y, existing.x, existing.y) < minSpacing) {
            return false
        }
    }
    return true
}

function updateGame() {
    // Update Sonic physics
    updateSonicPhysics()

    // Update enemies
    updateEnemies()

    // Update crabs
    updateCrabs()

    // Update projectiles
    updateProjectiles()

    // Update scattered rings
    updateScatteredRings()

    // Check collisions
    checkCollisions()

    // Update invulnerability
    if (sonicInvulnerable) {
        invulnerabilityTimer--
        if (invulnerabilityTimer <= 0) {
            sonicInvulnerable = false
            isHit = false
        }
    }

    // Update game timer
    gameTimer = floor((millis() - gameStartTime) / 1000)
}

function updateSonicPhysics() {
    // Apply friction when not pressing keys
    if (!keyIsPressed || (keyCode !== LEFT_ARROW && keyCode !== RIGHT_ARROW)) {
        sonicSpeed *= friction
        if (abs(sonicSpeed) < 0.1) {
            sonicSpeed = 0
            if (sonicGrounded) currentAnimation = "idle"
        }
    }

    // Apply gravity
    if (!sonicGrounded) {
        sonicVelocityY += gravity
        currentAnimation = "jumping"
    }

    // Update position
    sonicX += sonicSpeed
    sonicY += sonicVelocityY

    // Platform collision
    const wasGrounded = sonicGrounded
    sonicGrounded = false
    for (const platform of platforms) {
        let platformTopY = platform.y
        // For ramps, the collision surface is sloped.
        if (platform.type === "ramp") {
            if (sonicX + 15 > platform.x && sonicX - 15 < platform.x + platform.width) {
                const progress = (sonicX - platform.x) / platform.width
                platformTopY = lerp(platform.y1, platform.y2, progress)
                if (sonicY + 20 > platformTopY && sonicY + 20 < platformTopY + 20 && sonicVelocityY >= 0) {
                    sonicY = platformTopY - 20
                    sonicVelocityY = 0
                    sonicGrounded = true
                }
            }
        } else {
            // Normal flat platform collision
            if (sonicX + 20 > platform.x && sonicX - 20 < platform.x + platform.width) {
                if (sonicY + 20 > platform.y && sonicY + 20 < platform.y + 30 && sonicVelocityY >= 0) {
                    sonicY = platform.y - 20
                    sonicVelocityY = 0
                    sonicGrounded = true
                }
            }
        }
    }

    // If just landed, create dust effect
    if (sonicGrounded && !wasGrounded) {
        createDustEffect(sonicX, sonicY + 20)
        if (abs(sonicSpeed) > 0.5) currentAnimation = "running"
        else currentAnimation = "idle"
    }

    // Boundary checks
    if (sonicX < 20) sonicX = 20
    if (sonicX > levelWidth - 20) sonicX = levelWidth - 20

    // Fall into abyss
    if (sonicY > levelHeight + 100) {
        takeDamage()
    }
}

function updateEnemies() {
    const currentTime = millis()
    for (const enemy of enemies) {
        if (currentTime - enemy.lastShot > enemy.shootInterval) {
            // Shoot at Sonic if in range
            const distance = dist(enemy.x, enemy.y, sonicX, sonicY)
            if (distance < 300) {
                const angle = atan2(sonicY - enemy.y, sonicX - enemy.x)
                projectiles.push({
                    x: enemy.x,
                    y: enemy.y,
                    vx: cos(angle) * 3,
                    vy: sin(angle) * 3,
                    size: 8,
                })
                enemy.lastShot = currentTime
            }
        }
    }
}

function updateCrabs() {
    for (const crab of crabs) {
        crab.x += crab.direction * crab.speed

        // Reverse direction at platform edges
        if (crab.x <= crab.platformX || crab.x >= crab.platformX + crab.platformWidth - crab.width) {
            crab.direction *= -1
        }
    }
}

function updateProjectiles() {
    for (let i = projectiles.length - 1; i >= 0; i--) {
        const proj = projectiles[i]
        proj.x += proj.vx
        proj.y += proj.vy

        // Remove if off screen
        if (proj.x < camera.x - 100 || proj.x > camera.x + width + 100 || proj.y < -100 || proj.y > levelHeight + 100) {
            projectiles.splice(i, 1)
        }
    }
}

function updateScatteredRings() {
    for (let i = scatteredRings.length - 1; i >= 0; i--) {
        const ring = scatteredRings[i]
        ring.timer--
        ring.y += ring.vy
        ring.vy += 0.2 // gravity
        ring.x += ring.vx
        ring.vx *= 0.98 // friction

        // Bounce off ground
        for (const platform of platforms) {
            if (
                ring.x > platform.x &&
                ring.x < platform.x + platform.width &&
                ring.y > platform.y - 10 &&
                ring.y < platform.y + 10 &&
                ring.vy > 0
            ) {
                ring.vy *= -0.6
                ring.y = platform.y - 10
            }
        }

        // Remove if timer expires
        if (ring.timer <= 0) {
            scatteredRings.splice(i, 1)
        }
    }
}

function checkCollisions() {
    if (sonicInvulnerable) return

    // Ring collection
    for (const ring of gameRings) {
        if (!ring.collected && dist(sonicX, sonicY, ring.x, ring.y) < 25) {
            ring.collected = true
            sonicRings++
            // Play coin collection sound
            playSoundEffect(coinSound)
        }
    }

    // Scattered ring collection
    for (let i = scatteredRings.length - 1; i >= 0; i--) {
        const ring = scatteredRings[i]
        if (dist(sonicX, sonicY, ring.x, ring.y) < 25) {
            sonicRings++
            scatteredRings.splice(i, 1)
            // Play coin collection sound
            playSoundEffect(coinSound)
        }
    }

    // Spike collision
    for (const spike of spikes) {
        if (
            sonicX + 15 > spike.x &&
            sonicX - 15 < spike.x + spike.width &&
            sonicY + 15 > spike.y &&
            sonicY - 15 < spike.y + spike.height
        ) {
            takeDamage()
            return
        }
    }

    // Enemy collision - check if jumping on top or hitting from side
    for (let i = enemies.length - 1; i >= 0; i--) {
        const enemy = enemies[i]
        const distance = dist(sonicX, sonicY, enemy.x, enemy.y)

        if (distance < 30) {
            // Check if Sonic is above the enemy and falling down
            if (sonicY < enemy.y - 10 && sonicVelocityY > 0) {
                // Destroy enemy and bounce Sonic up
                enemies.splice(i, 1)
                sonicVelocityY = -8 // Bounce effect
                sonicRings += 10 // Bonus rings for defeating enemy
                sonicScore += 100 // Score for defeating enemy

                // Create destruction effect
                createDestructionEffect(enemy.x, enemy.y)
            } else {
                // Hit from side - take damage
                takeDamage()
                return
            }
        }
    }

    // Crab collision - same mechanic
    for (let i = crabs.length - 1; i >= 0; i--) {
        const crab = crabs[i]

        if (
            sonicX + 15 > crab.x &&
            sonicX - 15 < crab.x + crab.width &&
            sonicY + 15 > crab.y &&
            sonicY - 15 < crab.y + crab.height
        ) {
            // Check if Sonic is above the crab and falling down
            if (sonicY < crab.y - 5 && sonicVelocityY > 0) {
                // Destroy crab and bounce Sonic up
                crabs.splice(i, 1)
                sonicVelocityY = -8 // Bounce effect
                sonicRings += 5 // Bonus rings for defeating crab
                sonicScore += 100 // Score for defeating crab

                // Create destruction effect
                createDestructionEffect(crab.x + crab.width / 2, crab.y + crab.height / 2)
            } else {
                // Hit from side - take damage
                takeDamage()
                return
            }
        }
    }

    // Projectile collision
    for (let i = projectiles.length - 1; i >= 0; i--) {
        const proj = projectiles[i]
        if (dist(sonicX, sonicY, proj.x, proj.y) < 20) {
            takeDamage()
            projectiles.splice(i, 1)
            return
        }
    }

    // Water collision (slows down Sonic)
    for (const water of waterAreas) {
        if (sonicX > water.x && sonicX < water.x + water.width && sonicY > water.y && sonicY < water.y + water.height) {
            sonicSpeed *= 0.5
            if (sonicVelocityY > 0) sonicVelocityY *= 0.8
        }
    }
}

function takeDamage() {
    if (sonicInvulnerable) return

    if (sonicRings > 0) {
        // Scatter rings
        const ringsToScatter = min(sonicRings, 10)
        for (let i = 0; i < ringsToScatter; i++) {
            const angle = (i / ringsToScatter) * TWO_PI
            scatteredRings.push({
                x: sonicX,
                y: sonicY,
                vx: cos(angle) * random(3, 6),
                vy: sin(angle) * random(-8, -4),
                timer: 300, // 5 seconds at 60fps
            })
        }
        sonicRings = 0
    } else {
        // Lose a life
        sonicLives--
        if (sonicLives <= 0) {
            gameState = "GAME_OVER"
            // Stop gameplay music when game over
            stopAllMusic()
            return
        }
    }

    // Knockback effect
    sonicSpeed = sonicDirection * -4 // Push backward
    sonicVelocityY = -6 // Small upward bounce

    // Make Sonic invulnerable temporarily
    sonicInvulnerable = true
    invulnerabilityTimer = 180 // 3 seconds at 60fps
    isHit = true
}

function createDestructionEffect(x, y) {
    // Create particle explosion effect
    for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * TWO_PI
        particles.push({
            x: x,
            y: y,
            vx: cos(angle) * random(2, 5),
            vy: sin(angle) * random(2, 5) - 2,
            size: random(3, 8),
            color: random(["#ffff00", "#ff6600", "#ff0000"]),
            life: 60,
            maxLife: 60,
        })
    }
}

function createDustEffect(x, y) {
    for (let i = 0; i < 5; i++) {
        particles.push({
            x: x,
            y: y,
            vx: random(-1, 1),
            vy: random(-0.5, -1.5),
            size: random(4, 8),
            color: "#FFFFFF",
            life: 20, // Short lifespan for dust
            maxLife: 20,
        })
    }
}

function drawLevel() {
    push()
    translate(-camera.x, -camera.y)

    // Draw water areas
    fill(0, 100, 200, 150)
    noStroke()
    for (const water of waterAreas) {
        rect(water.x, water.y, water.width, water.height)
        // Water surface animation
        stroke(0, 150, 255)
        strokeWeight(2)
        for (let x = water.x; x < water.x + water.width; x += 20) {
            const waveY = water.y + sin((frameCount + x) * 0.1) * 3
            line(x, waveY, x + 20, waveY)
        }
    }

    // Draw abysses
    fill(0)
    noStroke()
    for (const abyss of abysses) {
        rect(abyss.x, 0, abyss.width, levelHeight)
    }

    // Draw platforms
    for (const platform of platforms) {
        if (platform.type === "ground" || platform.type === "ramp") {
            drawCheckeredPlatform(platform)
        } else {
            // Simple floating platform
            fill(139, 69, 19) // Brown
            stroke(101, 67, 33)
            strokeWeight(2)
            rect(platform.x, platform.y, platform.width, platform.height)
        }
    }

    // Draw spikes
    fill(SONIC_RED)
    noStroke()
    for (const spike of spikes) {
        triangle(
            spike.x,
            spike.y + spike.height,
            spike.x + spike.width / 2,
            spike.y,
            spike.x + spike.width,
            spike.y + spike.height,
        )
    }

    // Draw rings
    for (const ring of gameRings) {
        if (!ring.collected) {
            drawRing(ring.x, ring.y, ring.rotation)
            ring.rotation += 0.1
        }
    }

    // Draw scattered rings
    for (const ring of scatteredRings) {
        push()
        translate(ring.x, ring.y)
        const alpha = map(ring.timer, 0, 300, 50, 255)
        stroke(255, 255, 0, alpha)
        strokeWeight(3)
        fill(255, 255, 0, alpha * 0.5)
        ellipse(0, 0, 20, 20)
        pop()
    }

    // Draw particles (dust, explosions)
    drawMenuParticles() // Re-using this function as it handles particle life cycles

    pop()
}

function drawCheckeredPlatform(platform) {
    const darkBrown = color(101, 53, 15)
    const lightBrown = color(139, 69, 19)
    const grassGreen = color(34, 139, 34)
    const darkGrass = color(20, 100, 20)
    const tileSize = 20

    // Draw main platform body
    noStroke()
    for (let y = platform.y; y < platform.y + platform.height; y += tileSize) {
        for (let x = platform.x; x < platform.x + platform.width; x += tileSize) {
            const isDark = (floor(x / tileSize) + floor(y / tileSize)) % 2 === 0
            fill(isDark ? darkBrown : lightBrown)
            rect(x, y, tileSize, tileSize)
        }
    }

    // Draw grass top
    const topY = platform.y
    if (platform.type === "ramp") {
        // Draw sloped grass
        beginShape()
        fill(grassGreen)
        vertex(platform.x, platform.y1)
        vertex(platform.x + platform.width, platform.y2)
        vertex(platform.x + platform.width, platform.y2 - 10)
        vertex(platform.x, platform.y1 - 10)
        endShape(CLOSE)
    } else {
        // Draw flat grass
        fill(grassGreen)
        rect(platform.x, platform.y, platform.width, -10)
        fill(darkGrass)
        rect(platform.x, platform.y - 10, platform.width, 5)
    }
}

function drawRing(x, y, rotation) {
    push()
    translate(x, y)
    rotate(rotation)
    stroke(SONIC_YELLOW)
    strokeWeight(4)
    fill(
        Number.parseInt(SONIC_YELLOW.slice(1, 3), 16),
        Number.parseInt(SONIC_YELLOW.slice(3, 5), 16),
        Number.parseInt(SONIC_YELLOW.slice(5, 7), 16),
        64,
    )
    ellipse(0, 0, 30, 30)
    noFill()
    ellipse(0, 0, 20, 20)

    // Add a gleam effect
    const gleamAngle = frameCount * 0.05 + rotation
    const gleamX = cos(gleamAngle) * 10
    const gleamY = sin(gleamAngle) * 10
    fill(255, 255, 255, 200)
    noStroke()
    ellipse(gleamX, gleamY, 5, 5)

    pop()
}

// function drawSonic() {
//     push()
//     translate(sonicX - camera.x, sonicY - camera.y)

//     // Flashing effect when hit
//     if (isHit && frameCount % 10 < 5) {
//         tint(255, 100)
//     }

//     scale(spriteScale * sonicDirection, spriteScale)

//     if (sonicSpritesheet) {
//         const sprites = sonicSprites[currentAnimation]
//         if (sprites && sprites.length > 0) {
//             const currentSprite = sprites[floor(animationFrame) % sprites.length]

//             // Draw sprite from spritesheet
//             image(
//                 sonicSpritesheet,
//                 -currentSprite.w / 2,
//                 -currentSprite.h / 2,
//                 currentSprite.w,
//                 currentSprite.h,
//                 currentSprite.x,
//                 currentSprite.y,
//                 currentSprite.w,
//                 currentSprite.h,
//             )
//         }
//     }
//     noTint()
//     pop()
// }

function drawEnemies() {
    push()
    translate(-camera.x, -camera.y)

    // Draw shooting enemies (Moto Bug style)
    for (const enemy of enemies) {
        push()
        translate(enemy.x, enemy.y)
        // Body
        fill(SONIC_RED)
        stroke(0)
        strokeWeight(2)
        ellipse(0, -10, 40, 30)
        // Eye
        fill(255)
        ellipse(-10, -12, 12, 12)
        fill(0)
        ellipse(-11, -12, 5, 5)
        // Antenna
        stroke(0)
        line(5, -25, 10, -35)
        fill(SONIC_YELLOW)
        ellipse(10, -35, 8, 8)
        // Wheel
        fill(50)
        stroke(80)
        ellipse(0, 5, 25, 25)
        pop()
    }

    // Draw crabs
    for (const crab of crabs) {
        push()
        translate(crab.x + crab.width / 2, crab.y + crab.height / 2)
        // Body
        fill(255, 140, 0) // Orange
        stroke(200, 80, 0)
        strokeWeight(2)
        ellipse(0, 0, crab.width, crab.height)
        // Eyes
        fill(255)
        ellipse(-7, -5, 10, 10)
        ellipse(7, -5, 10, 10)
        fill(0)
        ellipse(-7, -5, 4, 4)
        ellipse(7, -5, 4, 4)
        // Claws (animated)
        const clawAngle = sin(frameCount * 0.1 + crab.x) * 0.5
        fill(255, 100, 0)
        push()
        translate(-crab.width / 2 - 5, 0)
        rotate(-PI / 4 + clawAngle)
        ellipse(0, 0, 12, 8)
        pop()
        push()
        translate(crab.width / 2 + 5, 0)
        rotate(PI / 4 - clawAngle)
        ellipse(0, 0, 12, 8)
        pop()
        pop()
    }

    pop()
}

function drawProjectiles() {
    push()
    translate(-camera.x, -camera.y)

    fill(255, 0, 0)
    noStroke()
    for (const proj of projectiles) {
        ellipse(proj.x, proj.y, proj.size, proj.size)
    }

    pop()
}

function drawUI() {
    // --- SCORE, TIME, RINGS HUD (Top Left) ---
    push()
    translate(20, 20)
    // Background panel
    fill(0, 50, 150, 180)
    stroke(255, 255, 255, 200)
    strokeWeight(2)
    rect(0, 0, 200, 120, 10)

    // Score
    fill(255)
    noStroke()
    textAlign(LEFT, CENTER)
    textSize(22)
    textStyle(BOLD)
    text("SCORE: " + sonicScore, 20, 25)

    // Time
    const minutes = floor(gameTimer / 60)
    const seconds = gameTimer % 60
    const timeString = nf(minutes, 2) + ":" + nf(seconds, 2)
    text("TIME: " + timeString, 20, 60)

    // Rings
    drawRing(20, 95, frameCount * 0.05)
    text("RINGS: " + sonicRings, 50, 95)
    pop()

    // --- LIVES HUD (Top Right) ---
    push()
    translate(width - 170, 20)
    // Background panel
    fill(0, 50, 150, 180)
    stroke(255, 255, 255, 200)
    strokeWeight(2)
    rect(0, 0, 150, 50, 10)
    // Sonic Head Icon
    if (sonicSpritesheet) {
        image(sonicSpritesheet, 10, 10, 30, 30, 16, 41, 35, 45) // Using idle sprite as icon
    }
    // Lives Text
    fill(255)
    noStroke()
    textAlign(LEFT, CENTER)
    textSize(28)
    textStyle(BOLD)
    text("x " + sonicLives, 55, 25)
    pop()

    // --- ACT INDICATOR (Top Center) ---
    push()
    translate(width / 2 - 60, 20)
    // Background panel
    fill(0, 50, 150, 180)
    stroke(255, 255, 255, 200)
    strokeWeight(2)
    rect(0, 0, 120, 50, 10)
    // Act text
    fill(255)
    noStroke()
    textAlign(CENTER, CENTER)
    textSize(28)
    textStyle(BOLD)
    text("ATO " + currentAct, 60, 25)
    pop()
}

function updateCamera() {
    // sEGUE O SONIC
    const targetX = sonicX - width / 2.5
    const targetY = 0

    camera.x = lerp(camera.x, targetX, 0.1)

    // Mantenha a câmera dentro dos limites do nível
    camera.x = constrain(camera.x, 0, levelWidth - width)
    camera.y = constrain(camera.y, 0, levelHeight - height)
}

function resetSonic() {
    sonicX = 100
    sonicY = 300
    sonicSpeed = 0
    sonicVelocityY = 0
    sonicGrounded = true
    sonicDirection = 1
    sonicLives = 3
    sonicRings = 0
    sonicScore = 0
    gameStartTime = millis()
    gameTimer = 0
    sonicInvulnerable = false
    invulnerabilityTimer = 0
    isHit = false
    currentAnimation = "idle"
    camera.x = 0
    camera.y = 0
    scatteredRings = []
    projectiles = []
    particles = []

    // Reseta o sistema de atos
    // currentAct = 1
    actEndReached = false
    actTransitionActive = false

    // Reseta a batalha de boss
    // bossActive = false
    bossHealth = 3
    currentMathQuestion = null
    userAnswer = ""
    answerCorrect = null
    bossHitTimer = 0
    showVictoryScreen = false

    // Reseta o codigo Konami
    konamiProgress = 0
    isMarioMode = false

    // Reseta o estado de pause
    isPaused = false
}

function onSegaAudioEnded() {
    audioFinished = true
}

function initializeSonicSprites() {
    // Define a posição dos sprites determinados na sprite sheet
    const spriteWidth = 35 // Largura dos sprites
    const spriteHeight = 45 // Altura dos sprites

    const runningWidth = 42 // Largura dos sprites (correndo) - descobri que mudam
    const runningHeight = 46 // Altura dos sprites (correndo) - descobri que mudam

    // Define a posição de cada sprite e salva na variavel sonicSprites utilizando objetos, com arrays.
    sonicSprites = {
        // Posições com o sonic parado.
        idle: [{
                x: 16,
                y: 41,
                w: spriteWidth,
                h: spriteHeight
            },
            {
                x: 61,
                y: 41,
                w: spriteWidth,
                h: spriteHeight
            },
            {
                x: 106,
                y: 41,
                w: spriteWidth,
                h: spriteHeight
            },
            {
                x: 151,
                y: 41,
                w: spriteWidth,
                h: spriteHeight
            },
            {
                x: 196,
                y: 41,
                w: spriteWidth,
                h: spriteHeight
            },
            {
                x: 241,
                y: 41,
                w: spriteWidth,
                h: spriteHeight
            },
            {
                x: 286,
                y: 41,
                w: spriteWidth,
                h: spriteHeight
            },
            {
                x: 331,
                y: 41,
                w: spriteWidth,
                h: spriteHeight
            },
            {
                x: 376,
                y: 41,
                w: spriteWidth,
                h: spriteHeight
            },
            {
                x: 422,
                y: 41,
                w: spriteWidth,
                h: spriteHeight
            },
            {
                x: 468,
                y: 41,
                w: spriteWidth,
                h: spriteHeight
            },
            {
                x: 516,
                y: 41,
                w: spriteWidth,
                h: spriteHeight
            },
            {
                x: 612,
                y: 41,
                w: spriteWidth,
                h: spriteHeight
            },
            {
                x: 660,
                y: 41,
                w: spriteWidth,
                h: spriteHeight
            },
            {
                x: 16,
                y: 105,
                w: spriteWidth,
                h: spriteHeight
            },
            {
                x: 64,
                y: 105,
                w: spriteWidth,
                h: spriteHeight
            },
            {
                x: 112,
                y: 105,
                w: spriteWidth,
                h: spriteHeight
            },
            {
                x: 160,
                y: 105,
                w: spriteWidth,
                h: spriteHeight
            },
            {
                x: 207,
                y: 105,
                w: spriteWidth,
                h: spriteHeight
            },
        ],
        // Posições com o sonic correndo
        running: [{
                x: 16,
                y: 236,
                w: spriteWidth,
                h: spriteHeight
            },
            {
                x: 64,
                y: 236,
                w: spriteWidth,
                h: spriteHeight
            },
            {
                x: 112,
                y: 236,
                w: spriteWidth,
                h: spriteHeight
            },
            {
                x: 160,
                y: 236,
                w: spriteWidth,
                h: spriteHeight
            },
            {
                x: 205,
                y: 236,
                w: spriteWidth,
                h: spriteHeight
            },
            {
                x: 252,
                y: 236,
                w: spriteWidth,
                h: spriteHeight
            },
        ],
        // Posições com o sonic rodando (não foi usado)
        spinning: [{
                x: 0,
                y: 96,
                w: spriteWidth,
                h: spriteHeight
            },
            {
                x: 32,
                y: 96,
                w: spriteWidth,
                h: spriteHeight
            },
            {
                x: 64,
                y: 96,
                w: spriteWidth,
                h: spriteHeight
            },
            {
                x: 96,
                y: 96,
                w: spriteWidth,
                h: spriteHeight
            },
        ],
        // Posições com o sonic pulando
        jumping: [{
                x: 16,
                y: 434,
                w: 30,
                h: 30
            },
            {
                x: 64,
                y: 434,
                w: 30,
                h: 30
            },
            {
                x: 109,
                y: 434,
                w: 30,
                h: 30
            },
            {
                x: 155,
                y: 434,
                w: 30,
                h: 30
            },
            {
                x: 201,
                y: 434,
                w: 30,
                h: 30
            },
        ],
    }
}

function initializeMarioSprites() {
    // Define a posição dos sprites determinados na sprite sheet (função igual a do sonic)
    marioSprites = {
        idle: [{
                x: 59,
                y: 53,
                w: 19,
                h: 38
            },
            {
                x: 82,
                y: 53,
                w: 19,
                h: 38
            },
        ],
        running: [{
                x: 131,
                y: 53,
                w: 18,
                h: 38
            },
            {
                x: 154,
                y: 53,
                w: 21,
                h: 38
            },
            {
                x: 179,
                y: 53,
                w: 21,
                h: 38
            },
            {
                x: 204,
                y: 53,
                w: 21,
                h: 38
            },
            {
                x: 229,
                y: 53,
                w: 19,
                h: 38
            },
        ],
        jumping: [{
            x: 283,
            y: 53,
            w: 23,
            h: 37
        }],
    }
}

function initializeMenuButtons() {
    // Inicializa os botões do menu
    menuButtons = [{
            // Texto do botão (muito chamado como label)
            text: "JOGAR",
            // Posição vertical do botão, dividido por 2 para ficar centralizado
            x: width / 2,
            // Altura do botão
            y: 350,
            // O que o botão faz quando é pressionado
            action: "LEVEL_INTRO",
            // Proporções do botão
            width: 320, // Largura
            height: 60, // Altura
        },
        // Mesmas explicações...
        {
            text: "INSTRUÇÕES",
            x: width / 2,
            y: 430,
            action: "CONTROLS",
            width: 320,
            height: 60,
        },
        {
            text: "CONFIGURAÇÕES",
            x: width / 2,
            y: 510,
            action: "SETTINGS",
            width: 320,
            height: 60,
        },
        {
            text: "CRÉDITOS",
            x: width / 2,
            y: 590,
            action: "CREDITS",
            width: 320,
            height: 60,
        },
    ]
}

function initializeRings() {
    rings = []
    for (let i = 0; i < 15; i++) {
        rings.push({
            x: random(width),
            y: random(height),
            rotation: random(TWO_PI),
            rotSpeed: random(0.02, 0.08),
            scale: random(0.3, 0.8),
            alpha: random(50, 150),
        })
    }
}

function initializeParticles() {
    particles = []
    for (let i = 0; i < 30; i++) {
        particles.push({
            x: random(width),
            y: random(height),
            vx: random(-1, 1),
            vy: random(-1, 1),
            size: random(2, 6),
            color: random(["#0066ff", "#ffcc00", "#ffffff"]),
        })
    }
}

function updateMouseHover() {
    mouseOverButton = -1

    if (gameState === "MAIN_MENU") {
        for (let i = 0; i < menuButtons.length; i++) {
            const button = menuButtons[i]
            if (
                mouseX > button.x - button.width / 2 &&
                mouseX < button.x + button.width / 2 &&
                mouseY > button.y - button.height / 2 &&
                mouseY < button.y + button.height / 2
            ) {
                mouseOverButton = i
                selectedButton = i
                break
            }
        }
    }
}

function drawMainMenu() {
    // Start menu music if not already playing
    if (currentMusic !== menuMusic) {
        playMusic(menuMusic)
    }

    // Animated parallax background
    drawParallaxBackground(parallaxOffsetX)

    // Title
    drawTitle()

    // Animated Sonic sprite in menu
    drawMenuSonic()

    // Menu buttons
    drawMenuButtons()

    // Update animations
    updateBackgroundAnimations()
}

function drawMenuSonic() {
    // Draw animated Sonic sprite on the main menu
    if (sonicSpritesheet) {
        push()
        translate(200, 500)
        scale(spriteScale * 1.5) // Make him a bit bigger on the menu

        const sprites = sonicSprites["idle"]
        if (sprites && sprites.length > 0) {
            const currentSprite = sprites[floor(animationFrame) % sprites.length]

            // Draw sprite from spritesheet
            image(
                sonicSpritesheet,
                -currentSprite.w / 2,
                -currentSprite.h / 2,
                currentSprite.w,
                currentSprite.h,
                currentSprite.x,
                currentSprite.y,
                currentSprite.w,
                currentSprite.h,
            )
        }
        pop()
    }
}

function drawParallaxBackground(offsetX) {
    background("#05a1e5") // Bright blue sky

    // Layer 1: Distant Clouds (slowest)
    const cloudColor = color(255, 255, 255, 150)
    fill(cloudColor)
    noStroke()
    for (let i = 0; i < 5; i++) {
        const x = ((i * 300 - offsetX * 0.2) % (width + 300)) - 300
        // Desenha um oval
        ellipse(x, 100, 200, 50)
        ellipse(x + 50, 120, 150, 40)
    }

    // Camada 2: Tabuleiro de xadrez no meio do campo
    const darkGreen = color(0, 118, 0)
    const lightGreen = color(0, 167, 0)
    const tileSize = 60
    for (let y = 400; y < height; y += tileSize) {
        for (let i = 0; i < width / tileSize + 2; i++) {
            const x = floor((i * tileSize - offsetX * 0.5) % (tileSize * 2))
            const isDark = (i + floor(y / tileSize)) % 2 === 0
            fill(isDark ? darkGreen : lightGreen)
            rect(i * tileSize - ((offsetX * 0.5) % (tileSize * 2)), y, tileSize, tileSize)
        }
    }
}

function drawMenuRings() {
    for (const ring of rings) {
        push()
        translate(ring.x, ring.y)
        rotate(ring.rotation)
        scale(ring.scale)

        // Ring outer circle
        stroke(SONIC_YELLOW)
        strokeWeight(4)
        fill(
            Number.parseInt(SONIC_YELLOW.slice(1, 3), 16),
            Number.parseInt(SONIC_YELLOW.slice(3, 5), 16),
            Number.parseInt(SONIC_YELLOW.slice(5, 7), 16),
            64,
        )
        ellipse(0, 0, 40, 40)

        // Ring inner circle
        fill(0, 0, 0, 0)
        ellipse(0, 0, 20, 20)

        pop()

        // Update ring
        ring.rotation += ring.rotSpeed
        ring.x += sin(ring.rotation) * 0.5
        ring.y += cos(ring.rotation) * 0.3

        // Wrap around screen
        if (ring.x > width + 50) ring.x = -50
        if (ring.x < -50) ring.x = width + 50
        if (ring.y > height + 50) ring.y = -50
        if (ring.y < -50) ring.y = height + 50
    }
}

function drawMenuParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
        const particle = particles[i]

        // Check if particle has life property (destruction effect)
        if (particle.life !== undefined) {
            particle.life--
            particle.y += particle.vy
            particle.x += particle.vx
            particle.vy += 0.2 // gravity
            particle.vx *= 0.98 // friction

            // Fade out effect
            const alpha = map(particle.life, 0, particle.maxLife, 0, 255)
            const particleColor = color(particle.color)
            fill(red(particleColor), green(particleColor), blue(particleColor), alpha)
            noStroke()
            ellipse(particle.x, particle.y, particle.size)

            // Remove when life expires
            if (particle.life <= 0) {
                particles.splice(i, 1)
            }
        } else {
            // Original menu particles
            fill(particle.color)
            noStroke()
            ellipse(particle.x, particle.y, particle.size)

            // Update particle
            particle.x += particle.vx
            particle.y += particle.vy

            // Wrap around screen
            if (particle.x > width) particle.x = 0
            if (particle.x < 0) particle.x = width
            if (particle.y > height) particle.y = 0
            if (particle.y < 0) particle.y = height + 50
        }
    }
}

function drawTitle() {
    // Main title
    textAlign(CENTER, CENTER)
    textSize(80)
    textStyle(BOLD)
    // Shadow
    fill(0, 0, 0, 100)
    text("SONIC VELOCITY", width / 2 + 5, 155)
    // Main text with gradient
    const c1 = color(DARK_BLUE)
    const c2 = color(SONIC_BLUE)
    for (let i = 0; i < 30; i++) {
        const inter = map(i, 0, 80, 0, 1)
        const c = lerpColor(c1, c2, inter)
        stroke(c)
        text("SONIC VELOCITY", width / 2, 150 - i + 40)
    }
    noStroke()

    // Subtitle
    fill(SONIC_YELLOW)
    stroke(0)
    strokeWeight(4)
    textSize(32)
    text("UFRN EDITION", width / 2, 220)
    noStroke()
}

function drawMenuButtons() {
    for (let i = 0; i < menuButtons.length; i++) {
        const button = menuButtons[i]
        const isSelected = i === selectedButton || i === mouseOverButton
        const isHovered = i === mouseOverButton

        // Button background
        if (isSelected) {
            fill(
                Number.parseInt(SONIC_BLUE.slice(1, 3), 16),
                Number.parseInt(SONIC_BLUE.slice(3, 5), 16),
                Number.parseInt(SONIC_BLUE.slice(5, 7), 16),
                200,
            )
            stroke(SONIC_YELLOW)
            strokeWeight(4)
            const pulseSize = 10 + sin(frameCount * 0.2) * 5
            rect(
                button.x - button.width / 2 - pulseSize / 2,
                button.y - button.height / 2,
                button.width + pulseSize,
                button.height,
                15,
            )
        } else {
            fill(
                Number.parseInt(DARK_BLUE.slice(1, 3), 16),
                Number.parseInt(DARK_BLUE.slice(3, 5), 16),
                Number.parseInt(DARK_BLUE.slice(5, 7), 16),
                180,
            )
            stroke(SONIC_BLUE)
            strokeWeight(3)
            rect(button.x - button.width / 2, button.y - button.height / 2, button.width, button.height, 15)
        }

        // Button text
        fill(isSelected ? SONIC_YELLOW : WHITE)
        stroke(0)
        strokeWeight(isSelected ? 5 : 4)
        textAlign(CENTER, CENTER)
        textSize(32)
        textStyle(BOLD)
        text(button.text, button.x, button.y)
        noStroke()

        // Selection indicator
        if (isSelected) {
            fill(SONIC_YELLOW)
            const arrowX = button.x - button.width / 2 - 40 + sin(frameCount * 0.3) * 5
            triangle(arrowX, button.y, arrowX + 20, button.y - 12, arrowX + 20, button.y + 12)
        }
    }
}

function drawCredits() {
    // Keep menu music playing in credits
    if (currentMusic !== menuMusic) {
        playMusic(menuMusic)
    }

    drawParallaxBackground(parallaxOffsetX)

    fill(SONIC_BLUE)
    textAlign(CENTER, CENTER)
    textSize(48)
    textStyle(BOLD)
    text("CRÉDITOS", width / 2, 100)

    fill(WHITE)
    textSize(24)
    const credits = [
        "Game Design: André Lucas Teixeira Paiva & Nathan Moura Guedes",
        "Programação: André Lucas Teixeira Paiva & Nathan Moura Guedes",
        "Gráficos: Biblioteca gráfica do p5.js",
        "Sprites: Facu e Mariorocks21",
        "",
        "Trilhas sonoras: suno.ai",
        "Inspiration: Sonic the Hedgehog",
        "",
        "Agradecimentos especiais:",
        "Professores Allan, Jadson e Jesaias",
        "UFRN e ECT",
        "",
        "Contato: mail@andrepaiva.dev"
    ]

    for (let i = 0; i < credits.length; i++) {
        text(credits[i], width / 2, 200 + i * 35)
    }

    fill(SONIC_YELLOW)
    textSize(18)
    text("Press ESC to return to menu", width / 2, height - 50)
}

function drawControls() {
    if (currentMusic !== menuMusic) {
        playMusic(menuMusic)
    }

    drawParallaxBackground(parallaxOffsetX)

    fill(SONIC_BLUE)
    textAlign(CENTER, CENTER)
    textSize(48)
    textStyle(BOLD)
    text("INSTRUCTIONS", width / 2, 100)

    fill(WHITE)
    textSize(20)
    textAlign(LEFT, CENTER)

    const controls = [
        "NAVEGAÇÃO NO MENU:",
        "  ↑/↓ Setas - Navegar pelo menu",
        "  Mouse - Passar o cursor e clicar nos botões",
        "  ENTER - Selecionar opção",
        "  ESC - Voltar ao menu principal",
        "",
        "CONTROLES DO JOGO:",
        "  ← → Setas - Mover para esquerda/direita",
        "  ↑ Seta ou BARRA DE ESPAÇO - Pular",
        "  ESC - Voltar ao menu",
        "",
        "JOGABILIDADE:",
        "  • Colete anéis para proteção.",
        "  • Pule sobre os inimigos para destruí-los.",
        "  • Evite espinhos e projéteis.",
        "  • Levar dano faz você perder os anéis.",
        "  • Levar dano sem anéis custa uma vida.",
    ]

    for (let i = 0; i < controls.length; i++) {
        const y = 200 + i * 30
        if (controls[i].startsWith("  ")) {
            fill(SONIC_YELLOW)
            text(controls[i], 120, y)
        } else if (controls[i] === "") {
            continue
        } else {
            fill(WHITE)
            text(controls[i], 80, y)
        }
    }

    fill(SONIC_YELLOW)
    textAlign(CENTER, CENTER)
    textSize(18)
    text("Press ESC to return to menu", width / 2, height - 50)
}

function drawSettings() {
    if (currentMusic !== menuMusic) {
        playMusic(menuMusic)
    }

    drawParallaxBackground(parallaxOffsetX)

    fill(SONIC_BLUE)
    textAlign(CENTER, CENTER)
    textSize(48)
    textStyle(BOLD)
    text("SETTINGS", width / 2, 100)

    fill(WHITE)
    textSize(24)
    textAlign(CENTER, CENTER)

    text("AUDIO CONTROLS", width / 2, 250)

    fill(SONIC_YELLOW)
    textSize(20)
    text("Press M to toggle music volume", width / 2, 300)
    text("Press N to toggle sound effects volume", width / 2, 340)

    textSize(24)
    fill(WHITE)
    text(`Music Volume: ${(musicVolume * 100).toFixed(0)}%`, width / 2, 400)
    text(`SFX Volume: ${(sfxVolume * 100).toFixed(0)}%`, width / 2, 440)

    fill(SONIC_YELLOW)
    textSize(18)
    text("Press ESC to return to menu", width / 2, height - 50)
}

function updateSpriteAnimation() {
    animationFrame += animationSpeed
}

function updateBackgroundAnimations() {
    parallaxOffsetX += 1
}

function handleTransition() {
    if (transitionDirection === 1) {
        // Fade out
        transitionAlpha += 15
        if (transitionAlpha >= 255) {
            transitionAlpha = 255
            gameState = nextState
            transitionDirection = -1

            // Initialize level intro timer
            if (gameState === "LEVEL_INTRO") {
                levelIntroStartTime = millis()
            }

            // Change animation based on new state
            if (gameState === "PLAY_GAME") {
                currentAnimation = "idle"
            } else if (gameState === "CREDITS") {
                currentAnimation = "spinning"
            } else if (gameState === "CONTROLS") {
                currentAnimation = "running"
            } else {
                currentAnimation = "idle"
            }
        }
    } else if (transitionDirection === -1) {
        // Fade in
        transitionAlpha -= 15
        if (transitionAlpha <= 0) {
            transitionAlpha = 0
            transitionDirection = 0
        }
    }
}

function startTransition(newState) {
    if (transitionDirection === 0) {
        nextState = newState
        transitionDirection = 1
        transitionAlpha = 0
    }
}

const UP_ARROW = 38
const DOWN_ARROW = 40
const LEFT_ARROW = 37
const RIGHT_ARROW = 39
const ENTER = 13
const ESCAPE = 27

function keyPressed() {
    // Check for Konami code sequence
    if (gameState === "PLAY_GAME" && !isPaused && !bossActive) {
        if (keyCode === konamiSequence[konamiProgress]) {
            konamiProgress++
            if (konamiProgress === konamiSequence.length) {
                // Konami code completed!
                isMarioMode = !isMarioMode
                konamiProgress = 0
                // Play a sound effect
                playSoundEffect(coinSound)
            }
        } else {
            // Reset progress if wrong key pressed
            konamiProgress = 0
        }
    }

    if (gameState === "LOGO_SEQUENCE") {
        // Skip logo sequence on any key press
        startTransition("MAIN_MENU")
    } else if (gameState === "LEVEL_INTRO") {
        // Skip level intro
        generateLevel()
        resetSonic()
        gameState = "PLAY_GAME"
        // Start gameplay music
        playMusic(gameplayMusic)
    } else if (gameState === "MAIN_MENU") {
        if (keyCode === UP_ARROW) {
            selectedButton = (selectedButton - 1 + menuButtons.length) % menuButtons.length
        } else if (keyCode === DOWN_ARROW) {
            selectedButton = (selectedButton + 1) % menuButtons.length
        } else if (keyCode === ENTER) {
            startTransition(menuButtons[selectedButton].action)
        }
    } else if (gameState === "PLAY_GAME") {
        // P key - pause/unpause
        if (keyCode === 80) {
            // P key
            isPaused = !isPaused
        } else if (keyCode === ESCAPE) {
            if (isPaused) {
                isPaused = false
            } else if (bossActive && currentMathQuestion) {
                // Cancel current question
                currentMathQuestion = null
                userAnswer = ""
                answerCorrect = null
            } else {
                startTransition("MAIN_MENU")
            }
        } else if (keyCode === 77 || keyCode === 109) {
            // M key - toggle music volume
            musicVolume = musicVolume > 0 ? 0 : 0.3
            if (menuMusic) menuMusic.setVolume(musicVolume)
            if (gameplayMusic) gameplayMusic.setVolume(musicVolume)
        } else if (keyCode === 78 || keyCode === 110) {
            // N key - toggle sound effects volume
            sfxVolume = sfxVolume > 0 ? 0 : 0.5
            if (jumpSound) jumpSound.setVolume(sfxVolume)
            if (coinSound) coinSound.setVolume(sfxVolume)
            if (segaAudio) segaAudio.setVolume(sfxVolume)
        }

        // Handle boss battle math question input
        if (bossActive && currentMathQuestion && answerCorrect === null) {
            if (keyCode >= 48 && keyCode <= 57) {
                // Number keys 0-9
                if (userAnswer.length < 5) {
                    // Limit answer length
                    userAnswer += String.fromCharCode(keyCode)
                }
            } else if (keyCode === 8) {
                // Backspace - remove last character
                userAnswer = userAnswer.slice(0, -1)
            } else if (keyCode === 13) {
                // Enter - submit answer
                checkMathAnswer()
            }
        }
    } else if (gameState === "GAME_OVER") {
        if (keyCode === 82 || keyCode === 114) {
            // R key - restart
            startTransition("LEVEL_INTRO")
        } else if (keyCode === ESCAPE) {
            startTransition("MAIN_MENU")
        }
    } else if (gameState === "CREDITS" || gameState === "CONTROLS" || gameState === "SETTINGS") {
        if (keyCode === ESCAPE) {
            startTransition("MAIN_MENU")
        } else if (keyCode === 77 || keyCode === 109) {
            // M key - toggle music volume
            musicVolume = musicVolume > 0 ? 0 : 0.3
            if (menuMusic) menuMusic.setVolume(musicVolume)
            if (gameplayMusic) gameplayMusic.setVolume(musicVolume)
        } else if (keyCode === 78 || keyCode === 110) {
            // N key - toggle sound effects volume
            sfxVolume = sfxVolume > 0 ? 0 : 0.5
            if (jumpSound) jumpSound.setVolume(sfxVolume)
            if (coinSound) coinSound.setVolume(sfxVolume)
            if (segaAudio) segaAudio.setVolume(sfxVolume)
        }
    }
}

function mousePressed() {
    if (gameState === "LEVEL_INTRO") {
        // Skip level intro
        generateLevel()
        resetSonic()
        gameState = "PLAY_GAME"
        // Start gameplay music
        playMusic(gameplayMusic)
    } else if (gameState === "MAIN_MENU" && mouseOverButton !== -1) {
        startTransition(menuButtons[mouseOverButton].action)
    } else if (gameState === "PLAY_GAME" && bossActive && currentMathQuestion && answerCorrect === null) {
        // Check if clicked on submit button in math question
        const submitButtonX = width / 2
        const submitButtonY = height / 2 + 80
        const submitButtonWidth = 120
        const submitButtonHeight = 40

        if (
            mouseX > submitButtonX - submitButtonWidth / 2 &&
            mouseX < submitButtonX + submitButtonWidth / 2 &&
            mouseY > submitButtonY - submitButtonHeight / 2 &&
            mouseY < submitButtonY + submitButtonHeight / 2
        ) {
            checkMathAnswer()
        }
    }
}

// New functions for act system, boss battle, and pause functionality

// Draw the act end marker (goal post or special object)
function drawActEndMarker() {
    // Only draw if we're not in a transition
    if (actTransitionActive) return

    // Position the marker near the end of the level
    const markerX = levelWidth - 300
    let markerY = 600 // Default Y in case no platform is found

    // Find the actual ground height at the marker's X position
    for (const platform of platforms) {
        if (
            markerX >= platform.x &&
            markerX <= platform.x + platform.width &&
            (platform.type === "ground" || platform.type === "ramp")
        ) {
            if (platform.type === "ramp") {
                const progress = (markerX - platform.x) / platform.width
                markerY = lerp(platform.y1, platform.y2, progress)
            } else {
                markerY = platform.y
            }
            break // Found the correct platform
        }
    }

    push()
    translate(-camera.x, -camera.y)

    // Draw a goal post
    stroke(0)
    strokeWeight(3)
    fill(SONIC_YELLOW)
    rect(markerX - 5, markerY - 150, 10, 150) // Post

    fill(SONIC_RED)
    rect(markerX - 40, markerY - 150, 80, 30) // Sign

    fill(255)
    textAlign(CENTER, CENTER)
    textSize(16)
    noStroke()
    text("GOAL", markerX, markerY - 135)

    // Check if Sonic has reached the goal
    // The activation area is from the top of the sign to the ground
    if (
        !actEndReached &&
        sonicX > markerX - 20 &&
        sonicX < markerX + 20 &&
        sonicY > markerY - 170 &&
        sonicY < markerY + 20
    ) {
        actEndReached = true
        startActTransition()
    }

    pop()
}

// Start transition to next act
function startActTransition() {
    actTransitionActive = true

    // Increment act
    currentAct++

    // If moving to Act 3, activate boss
    if (currentAct === 3) {
        bossActive = true
    }

    // Start transition to level intro
    startTransition("LEVEL_INTRO")
}

// Draw the boss (SIGAA logo)
function drawBoss() {
    const bossX = levelWidth - 400 // Position boss near end of level
    const bossY = 300
    const bossSize = 150

    push()
    translate(-camera.x, -camera.y)

    // Draw boss with hit effect if recently hit
    if (bossHitTimer > 0) {
        tint(255, 0, 0, 200) // Red tint when hit
        bossHitTimer--
    }

    // Draw the boss image
    if (bossImage) {
        imageMode(CENTER)
        image(bossImage, bossX, bossY, bossSize, bossSize)
        imageMode(CORNER)
    } else {
        // Fallback if image not loaded
        fill(255, 0, 0)
        ellipse(bossX, bossY, bossSize, bossSize)
        fill(255)
        textAlign(CENTER, CENTER)
        textSize(20)
        text("SIGAA", bossX, bossY)
    }

    noTint()

    // Draw boss health
    const healthBarWidth = 200
    const healthBarHeight = 20
    const healthX = bossX - healthBarWidth / 2
    const healthY = bossY - bossSize / 2 - 30

    // Background
    fill(100)
    rect(healthX, healthY, healthBarWidth, healthBarHeight)

    // Health
    fill(255, 0, 0)
    rect(healthX, healthY, healthBarWidth * (bossHealth / 3), healthBarHeight)

    // Border
    noFill()
    stroke(0)
    strokeWeight(2)
    rect(healthX, healthY, healthBarWidth, healthBarHeight)

    // Check collision with Sonic
    if (!sonicInvulnerable && !currentMathQuestion && dist(sonicX, sonicY, bossX, bossY) < bossSize / 2 + 20) {
        // Generate math question when Sonic touches boss
        generateMathQuestion()
    }

    pop()
}

// Generate a random math question
function generateMathQuestion() {
    const operations = ["+", "-", "*", "/"]
    const operation = operations[floor(random(operations.length))]

    let num1, num2, answer

    // Generate appropriate numbers based on operation
    switch (operation) {
        case "+":
            num1 = floor(random(1, 50))
            num2 = floor(random(1, 50))
            answer = num1 + num2
            break
        case "-":
            num1 = floor(random(10, 100))
            num2 = floor(random(1, num1))
            answer = num1 - num2
            break
        case "*":
            num1 = floor(random(1, 12))
            num2 = floor(random(1, 12))
            answer = num1 * num2
            break
        case "/":
            num2 = floor(random(1, 12))
            answer = floor(random(1, 12))
            num1 = num2 * answer // Ensure clean division
            break
    }

    currentMathQuestion = {
        text: `${num1} ${operation} ${num2} = ?`,
        answer: answer,
    }

    userAnswer = ""
    answerCorrect = null
}

// Check the player's answer to the math question
function checkMathAnswer() {
    if (!currentMathQuestion) return

    const playerAnswer = Number.parseInt(userAnswer)

    if (isNaN(playerAnswer)) {
        // Invalid answer
        answerCorrect = false
        playSoundEffect(incorrectSound)

        // Reset after a delay
        setTimeout(() => {
            currentMathQuestion = null
            userAnswer = ""
            answerCorrect = null
        }, 2000)

        return
    }

    if (playerAnswer === currentMathQuestion.answer) {
        // Correct answer
        answerCorrect = true
        playSoundEffect(correctSound)

        // Damage boss
        bossHealth--
        bossHitTimer = 30
        playSoundEffect(bossHitSound)

        // Check if boss is defeated
        if (bossHealth <= 0) {
            // Boss defeated
            bossActive = false
            showVictoryScreen = true
            victoryStartTime = millis()
        }

        // Reset after a delay
        setTimeout(() => {
            currentMathQuestion = null
            userAnswer = ""
            answerCorrect = null
        }, 2000)
    } else {
        // Wrong answer
        answerCorrect = false
        playSoundEffect(incorrectSound)

        // Reset after a delay
        setTimeout(() => {
            currentMathQuestion = null
            userAnswer = ""
            answerCorrect = null
        }, 2000)
    }
}

// Draw the math question interface
function drawMathQuestion() {
    push()

    // Semi-transparent background
    fill(0, 0, 0, 200)
    rect(0, 0, width, height)

    // Question panel
    fill(50, 100, 200)
    stroke(255)
    strokeWeight(3)
    rectMode(CENTER)
    rect(width / 2, height / 2, 400, 200, 20)

    // Question text
    fill(255)
    noStroke()
    textAlign(CENTER, CENTER)
    textSize(32)
    text(currentMathQuestion.text, width / 2, height / 2 - 40)

    // Answer input box
    fill(255)
    stroke(0)
    strokeWeight(2)
    rect(width / 2, height / 2 + 20, 200, 40)

    // User's answer
    fill(0)
    noStroke()
    textSize(28)
    text(userAnswer, width / 2, height / 2 + 20)

    // Submit button
    fill(0, 150, 0)
    stroke(255)
    strokeWeight(2)
    rect(width / 2, height / 2 + 80, 120, 40, 10)

    fill(255)
    noStroke()
    textSize(20)
    text("SUBMIT", width / 2, height / 2 + 80)

    // Feedback for correct/incorrect
    if (answerCorrect !== null) {
        textSize(24)
        if (answerCorrect) {
            fill(0, 255, 0)
            text("CORRECT!", width / 2, height / 2 - 80)
        } else {
            fill(255, 0, 0)
            text("INCORRECT!", width / 2, height / 2 - 80)
        }
    }

    rectMode(CORNER)
    pop()
}

// Draw the pause screen
function drawPauseScreen() {
    push()

    // Semi-transparent background
    fill(0, 0, 0, 150)
    rect(0, 0, width, height)

    // Pause text
    fill(255)
    textAlign(CENTER, CENTER)
    textSize(48)
    textStyle(BOLD)
    text("GAME PAUSED", width / 2, height / 2 - 40)

    textSize(24)
    text("Press P to continue", width / 2, height / 2 + 40)

    pop()
}

// Draw the victory screen
function drawVictoryScreen() {
    push()

    // Calculate fade-in effect
    const elapsed = millis() - victoryStartTime
    const alpha = min(255, elapsed / 10)

    // Semi-transparent background
    fill(0, 0, 0, alpha)
    rect(0, 0, width, height)

    if (elapsed > 500) {
        // Delay before showing text
        // Victory text
        fill(255, 255, 0, alpha)
        textAlign(CENTER, CENTER)
        textSize(64)
        textStyle(BOLD)
        text("CONGRATULATIONS!", width / 2, height / 2 - 80)

        fill(255, alpha)
        textSize(32)
        text("You defeated the SIGAA boss!", width / 2, height / 2)

        if (elapsed > 1500) {
            // Delay before showing return option
            textSize(24)
            text("Press ESC to return to menu", width / 2, height / 2 + 100)
        }
    }

    pop()

    // Return to menu after 10 seconds if no key press
    if (elapsed > 10000) {
        startTransition("MAIN_MENU")
    }
}

// Modify drawSonic to handle Mario mode
function drawSonic() {
    push()
    translate(sonicX - camera.x, sonicY - camera.y)

    // Flashing effect when hit
    if (isHit && frameCount % 10 < 5) {
        tint(255, 100)
    }

    // Escala do sonic
    const characterScale = isMarioMode ? 2 : 1.5

    scale(characterScale * sonicDirection, characterScale)

    if (isMarioMode) {
        // Draw Mario using sprites
        const sprites = marioSprites[currentAnimation]
        if (sprites && sprites.length > 0) {
            const currentSprite = sprites[floor(animationFrame) % sprites.length]

            // Draw sprite from spritesheet
            image(
                marioSpritesheet,
                -currentSprite.w / 2,
                -currentSprite.h / 2,
                currentSprite.w,
                currentSprite.h,
                currentSprite.x,
                currentSprite.y,
                currentSprite.w,
                currentSprite.h,
            )
        }
    } else if (sonicSpritesheet) {
        // Draw normal Sonic
        const sprites = sonicSprites[currentAnimation]
        if (sprites && sprites.length > 0) {
            const currentSprite = sprites[floor(animationFrame) % sprites.length]

            // Draw sprite from spritesheet
            image(
                sonicSpritesheet,
                -currentSprite.w / 2,
                -currentSprite.h / 2,
                currentSprite.w,
                currentSprite.h,
                currentSprite.x,
                currentSprite.y,
                currentSprite.w,
                currentSprite.h,
            )
        }
    }

    noTint()
    pop()
}