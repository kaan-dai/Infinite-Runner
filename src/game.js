document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const scoreElement = document.getElementById('score');
    const highScoreElement = document.getElementById('highScore');
    const finalScoreElement = document.getElementById('finalScore');
    const finalHighScoreElement = document.getElementById('finalHighScore');
    const gameOverElement = document.getElementById('gameOver');
    const startScreenElement = document.getElementById('startScreen');

    // Set canvas dimensions
    canvas.width = 800;
    canvas.height = 400;

    // Texture loading
    const textures = {
        player: new Image(),
        playerDucking: new Image(),
        smallObstacle: new Image(),
        largeObstacle: new Image(),
        airObstacle: new Image(),
        airObstacle1: new Image(), 
        airObstacle2: new Image(), 
        dropping: new Image(),
        droppingGround: new Image(),
        ground: new Image(),
        background: new Image(),
        cloud: new Image(),
        // Snow biome textures
        snowPlayer: new Image(),
        snowPlayerDucking: new Image(),
        snowSmallObstacle: new Image(),
        snowLargeObstacle: new Image(),
        snowAirObstacle: new Image(),
        snowAirObstacle1: new Image(),
        snowAirObstacle2: new Image(),
        snowDropping: new Image(),
        snowDroppingGround: new Image(),
        snowGround: new Image(),
        snowBackground: new Image(),
        snowCloud: new Image(),
        // Lava biome textures
        lavaPlayer: new Image(),
        lavaPlayerDucking: new Image(),
        lavaSmallObstacle: new Image(),
        lavaLargeObstacle: new Image(),
        lavaAirObstacle: new Image(),
        lavaAirObstacle1: new Image(),
        lavaAirObstacle2: new Image(),
        lavaDropping: new Image(),
        lavaDroppingGround: new Image(),
        lavaGround: new Image(),
        lavaBackground: new Image(),
        lavaCloud: new Image()
    };

    // Texture paths
    const texturePaths = {
        player: 'assets/textures/player.png',
        playerDucking: 'assets/textures/player_ducking.png',
        smallObstacle: 'assets/textures/small_obstacle.png',
        largeObstacle: 'assets/textures/large_obstacle.png',
        airObstacle: 'assets/textures/air_obstacle.png',
        airObstacle1: 'assets/textures/air_obstacle1.png', // First frame path
        airObstacle2: 'assets/textures/air_obstacle2.png', // Second frame path
        dropping: 'assets/textures/dropping.png',
        droppingGround: 'assets/textures/dropping_ground.png',
        ground: 'assets/textures/ground.png',
        background: 'assets/textures/background.png',
        cloud: 'assets/textures/cloud.png',
        // Snow biome textures
        snowPlayer: 'assets/textures/snow_player.png',
        snowPlayerDucking: 'assets/textures/snow_player_ducking.png',
        snowSmallObstacle: 'assets/textures/snow_small_obstacle.png',
        snowLargeObstacle: 'assets/textures/snow_large_obstacle.png',
        snowAirObstacle: 'assets/textures/snow_air_obstacle.png',
        snowAirObstacle1: 'assets/textures/snow_air_obstacle1.png',
        snowAirObstacle2: 'assets/textures/snow_air_obstacle2.png',
        snowDropping: 'assets/textures/snow_dropping.png',
        snowDroppingGround: 'assets/textures/snow_dropping_ground.png',
        snowGround: 'assets/textures/snow_ground.png',
        snowBackground: 'assets/textures/snow_background.png',
        snowCloud: 'assets/textures/snow_cloud.png',
        // Lava biome textures
        lavaPlayer: 'assets/textures/lava_player.png',
        lavaPlayerDucking: 'assets/textures/lava_player_ducking.png',
        lavaSmallObstacle: 'assets/textures/lava_small_obstacle.png',
        lavaLargeObstacle: 'assets/textures/lava_large_obstacle.png',
        lavaAirObstacle: 'assets/textures/lava_air_obstacle.png',
        lavaAirObstacle1: 'assets/textures/lava_air_obstacle1.png',
        lavaAirObstacle2: 'assets/textures/lava_air_obstacle2.png',
        lavaDropping: 'assets/textures/lava_dropping.png',
        lavaDroppingGround: 'assets/textures/lava_dropping_ground.png',
        lavaGround: 'assets/textures/lava_ground.png',
        lavaBackground: 'assets/textures/lava_background.png',
        lavaCloud: 'assets/textures/lava_cloud.png'
    };

    // Track loading of textures
    let texturesLoaded = 0;
    const totalTextures = Object.keys(textures).length;
    let texturesReady = false;

    // Game state
    let gameActive = false;
    let gameStarted = false;
    let score = 0;
    let highScore = localStorage.getItem('RunnerHighScore') || 0;
    let speed = 2;
    let speedIncreaseInterval = 1000;
    let lastSpeedIncrease = 0;
    let groundOffset = 0; // Track ground texture offset for sliding effect

    // Track current biome
    let currentBiome = 'default';
    const BIOME_TRANSITION_SCORE = 3000;
    const BIOME_CYCLE = ['default', 'snow', 'lava'];
    let currentBiomeIndex = 0;

    let obstacles = [];
    let clouds = [];
    let droppings = [];

    // Add transition effect variables
    let transitionActive = false;
    let transitionAlpha = 0;
    const TRANSITION_SPEED = 0.05;
    let targetBiome = 'default';
    let targetBiomeIndex = 0;
    highScoreElement.textContent = `High Score: ${highScore}`;

    // Game elements
    const player = {
        x: 100,
        y: 350,
        width: 30,
        height: 50,
        jumping: false,
        ducking: false,
        jumpHeight: 4,
        gravity: 0.085,
        velocity: 0
    };

    const ground = {
        y: 350,
        height: 50
    };
    
    // Controls
    const keys = {
        space: false,
        down: false
    };

    // Event listeners
    document.addEventListener('keydown', (e) => {
        if (e.code  == 'Space') {
            keys.space = true;
           
            // Start game if not started yet
            if (!gameStarted) {
                startGame();
                e.preventDefault();
                return;
            }
            
            // Restart game if game over
            if (!gameActive && gameStarted) {
                restartGame();
                e.preventDefault();
                return;
            }
           
            if (gameActive && !player.jumping && !player.ducking) {
                player.jumping = true;
                player.velocity = -player.jumpHeight;
            }
            e.preventDefault();
        }
        if (e.code == 'ArrowDown') {
            keys.down = true;
            if (gameActive && !player.jumping) {
                player.ducking = true;
                player.height = 25; // Reduce height when ducking
            }
            e.preventDefault();
        }
    });

    document.addEventListener('keyup', (e) => {
        if (e.code == 'Space') {
            keys.space = false;
        }
        if (e.code == 'ArrowDown') {
            keys.down = false;
            if (player.ducking) {
                player.ducking = false;
                player.height = 50; // Restore height
            }
        }
    });

    // Game functions
    function startGame() {
        gameStarted = true;
        gameActive = true;
       
        // Give clouds proper speed when the game starts
        clouds.forEach(cloud => {
            cloud.speed = 1 + Math.random() * 2;
        });
       
        startScreenElement.classList.add('hidden');
        animate();
    }

    function restartGame() {
        gameActive = true;
        score = 0;
        speed = 2;
        lastSpeedIncrease = 0;
        obstacles = [];
        clouds = [];
        droppings = []; // Clear droppings
        player.y = 350;
        player.jumping = false;
        player.ducking = false;
        player.height = 50;
        player.velocity = 0;
        
        // Reset biome to default
        currentBiome = 'default';
        currentBiomeIndex = 0;
        targetBiome = 'default';
        targetBiomeIndex = 0;
        transitionActive = false;
        transitionAlpha = 0;
        
        gameOverElement.classList.add('hidden');
        scoreElement.textContent = `Score: 0`;
        highScoreElement.textContent = `High Score: ${highScore}`;
        animate();
    }

    function generateObstacle() {
        // Randomly generate ground or air obstacle
        const isAirObstacle = Math.random() > 0.7;
       
        if (isAirObstacle) {

            const jumpHeight = player.jumpHeight;
            const gravity = player.gravity;
            const maxJumpHeight = (jumpHeight * jumpHeight) / (2 * gravity);
           
            const highPosition = ground.y - Math.floor(maxJumpHeight) - 30; // Air obstacle height

            const midPosition = ground.y - Math.floor(maxJumpHeight / 2) - 25;
            const position = Math.random() > 0.5 ? highPosition : midPosition;
           
            obstacles.push({
                x: canvas.width,
                y: position,
                width: 50,
                height: 30,
                type: 'air',
                canDrop: true,             
                dropCountdown: Math.floor(Math.random() * 100) + 50,  // Random countdown until drop
                animationFrame: 0,        
                animationCounter: 0,       
                animationSpeed: 30 + Math.floor(Math.random() * 5) 
            });

        } else {

            const numObstacles = 1 + Math.floor(Math.random() * 4); // Random number between 1 and 4
            let currentX = canvas.width; 
           
            for (let i = 0; i < numObstacles; i++) {
                // Two fixed sizes for ground obstacles
                const isSmallObstacle = Math.random() > 0.5;
               
                let width, height;
                if (isSmallObstacle) {

                    width = 20;
                    height = 30;

                } else {

                    width = 20;
                    height = 35;
                }
               
                obstacles.push({
                    x: currentX,
                    y: ground.y - height,
                    width: width,
                    height: height,
                    type: 'ground'
                });
               
                // Add minimal spacing between obstacles (2-5 pixels)
                currentX += width + 2 + Math.floor(Math.random() * 4);
            }
        }
    }

    function createCloud(force = false) {
        const y = 50 + Math.random() * 100;
        const width = 40 + Math.random() * 60;
        
        // If we're in lava biome, make clouds darker and lower
        let cloudHeight, cloudSpeed;
        
        if (currentBiome === 'lava') {
            // Lava biome clouds are lower, larger and slower (ash clouds)
            cloudHeight = 30 + Math.random() * 15;
            cloudSpeed = 0.5 + Math.random();
        } else {
            // Normal or snow biome clouds
            cloudHeight = 20 + Math.random() * 10;
            cloudSpeed = 1 + Math.random() * 2;
        }
       
        clouds.push({
            x: canvas.width,
            y: y,
            width: width,
            height: cloudHeight,
            speed: cloudSpeed
        });
    }

    function generateDropping(obstacle) {
        droppings.push({
            x: obstacle.x + obstacle.width / 2,  
            y: obstacle.y + obstacle.height,     
            width: 5,                           
            height: 8,                           
            speed: 2,                           
            onGround: false                      
        });
    }

    function updateObstacles() {
        // Add randomness to obstacle generation
        const randomGap = Math.floor(Math.random() * 200);
       
        
        let shouldGenerateNewObstacle = obstacles.length == 0;
       
        if (!shouldGenerateNewObstacle) {
            const lastObstacle = obstacles[obstacles.length - 1];
            // If the last obstacle was an air obstacle, use the standard logic
            if (lastObstacle.type == 'air') {
                shouldGenerateNewObstacle = lastObstacle.x < canvas.width - (500 + randomGap);
            } else {
                // For ground obstacles, we need to check if the entire group has moved far enough
                // Find the rightmost obstacle of the current group
                let rightmostX = 0;
                for (const obstacle of obstacles) {
                    const obstacleRightEdge = obstacle.x + obstacle.width;
                    if (obstacleRightEdge > rightmostX) {
                        rightmostX = obstacleRightEdge;
                    }
                }
                shouldGenerateNewObstacle = rightmostX < canvas.width - (500 + randomGap);
            }
        }
       
        if (shouldGenerateNewObstacle) {
            generateObstacle();
        }

        obstacles = obstacles.filter(obstacle => {
            obstacle.x -= speed;
           
            // Handle dropping from air obstacles
            if (obstacle.type == 'air' && obstacle.canDrop) {
                obstacle.dropCountdown--;
               
                // When countdown reaches zero, create a dropping
                if (obstacle.dropCountdown <= 0) {
                    generateDropping(obstacle);
                    obstacle.canDrop = false; // Prevent multiple drops
                }
            }
           
            return obstacle.x + obstacle.width > 0;
        });
       
        // Move grounded droppings with the world
        droppings.forEach(dropping => {
            if (dropping.onGround) {
            }
        });
    }

    function updateClouds() {
        
        clouds = clouds.filter(cloud => {
            cloud.x -= cloud.speed;
            return cloud.x + cloud.width > 0;
        });
    }

    function updatePlayer() {
        // Apply gravity and update jump
        if (player.jumping) {
            player.velocity += player.gravity;
            player.y += player.velocity;

            // Check if landed
            if (player.y >= 350) {
                player.y = 350;
                player.jumping = false;
                player.velocity = 0;
            }
        }
    }

    function checkCollision() {
        for (const obstacle of obstacles) {
            if (
                player.x < obstacle.x + obstacle.width &&
                player.x + player.width > obstacle.x &&
                player.y - player.height < obstacle.y + obstacle.height &&
                player.y > obstacle.y
            ) {
                gameActive = false;
               
                // Update high score if current score is higher
                if (score > highScore) {
                    highScore = score;
                    localStorage.setItem('RunnerHighScore', highScore);
                    highScoreElement.textContent = `High Score: ${highScore}`;
                }
               
                finalScoreElement.textContent = score;
                finalHighScoreElement.textContent = highScore;
                gameOverElement.classList.remove('hidden');
            }
        }
    }

    function updateScore() {
        score++;
        scoreElement.textContent = `Score: ${score}`;
    }

    function drawGround() {
        if (texturesReady) {
            // Get appropriate ground texture based on biome
            const groundTexture = getBiomeTexture(textures.ground, textures.snowGround, textures.lavaGround);
            
            if (groundTexture.complete) {
                // Use pattern for repeating ground texture
                try {
                    const groundPattern = ctx.createPattern(groundTexture, 'repeat');
                    
                    // Save current transform state
                    ctx.save();
                    
                    // Move the pattern by the current groundOffset
                    ctx.translate(groundOffset, 0);
                    
                    ctx.fillStyle = groundPattern;
                    ctx.fillRect(-groundOffset, ground.y, canvas.width + groundTexture.width, ground.height);
                    
                    // Restore the transform state
                    ctx.restore();
                } catch (e) {
                    // Fallback with biome-appropriate colors
                    if (currentBiome === 'snow') {
                        ctx.fillStyle = '#ffffff'; // White snow
                    } else if (currentBiome === 'lava') {
                        ctx.fillStyle = '#8b0000'; // Dark red lava rock
                    } else {
                        ctx.fillStyle = '#f0f0f0'; // Default light grey
                    }
                    ctx.fillRect(0, ground.y, canvas.width, ground.height);
                }
            } else {
                // Fallback with biome-appropriate colors
                if (currentBiome === 'snow') {
                    ctx.fillStyle = '#ffffff'; // White snow
                } else if (currentBiome === 'lava') {
                    ctx.fillStyle = '#8b0000'; // Dark red lava rock
                } else {
                    ctx.fillStyle = '#f0f0f0'; // Default light grey
                }
                ctx.fillRect(0, ground.y, canvas.width, ground.height);
            }
        } else {
            // Fallback with biome-appropriate colors
            if (currentBiome === 'snow') {
                ctx.fillStyle = '#ffffff'; // White snow
            } else if (currentBiome === 'lava') {
                ctx.fillStyle = '#8b0000'; // Dark red lava rock
            } else {
                ctx.fillStyle = '#f0f0f0'; // Default light grey
            }
            ctx.fillRect(0, ground.y, canvas.width, ground.height);
        }
    }

    function drawHorizon() {
        // Set horizon color based on biome
        if (currentBiome === 'snow') {
            ctx.strokeStyle = '#a0c0e0'; // Light blue-grey for snow
        } else if (currentBiome === 'lava') {
            ctx.strokeStyle = '#ff4500'; // Orange-red for lava
        } else {
            ctx.strokeStyle = '#a0a0a0'; // Default grey
        }
        
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, ground.y);
        ctx.lineTo(canvas.width, ground.y);
        ctx.stroke();
    }

    function drawPlayer() {
        if (texturesReady) {
            // Select player texture based on ducking state and biome
            const playerTexture = player.ducking ? 
                getBiomeTexture(textures.playerDucking, textures.snowPlayerDucking, textures.lavaPlayerDucking) : 
                getBiomeTexture(textures.player, textures.snowPlayer, textures.lavaPlayer);
            
            ctx.drawImage(
                playerTexture,
                player.x,
                player.y - player.height,
                player.width,
                player.height
            );
        } else {
            // Fallback with biome-appropriate colors
            if (currentBiome === 'snow') {
                ctx.fillStyle = '#e0f0ff'; // Light blue-white for snow
            } else if (currentBiome === 'lava') {
                ctx.fillStyle = '#ff6600'; // Orange for lava
            } else {
                ctx.fillStyle = '#f0f0f0'; // Default light grey
            }
            ctx.fillRect(player.x, player.y - player.height, player.width, player.height);
            // Draw face details
            ctx.fillStyle = currentBiome === 'lava' ? '#ffcc00' : '#2a2a2a';
            // Eye
            ctx.fillRect(player.x + 20, player.y - player.height + 10, 5, 5);
            // Legs
            if (!player.ducking) {
                ctx.fillRect(player.x + 5, player.y, 5, 10);
                ctx.fillRect(player.x + 20, player.y, 5, 10);
            }
        }
    }

    function drawObstacles() {
        obstacles.forEach(obstacle => {
            if (texturesReady) {
                let obstacleImage;
                if (obstacle.type === 'air') {
                    // Select the correct bird frame based on animation state and biome
                    if (obstacle.animationFrame === 0) {
                        obstacleImage = getBiomeTexture(textures.airObstacle, textures.snowAirObstacle, textures.lavaAirObstacle);
                    } else if (obstacle.animationFrame === 1) {
                        obstacleImage = getBiomeTexture(textures.airObstacle1, textures.snowAirObstacle1, textures.lavaAirObstacle1);
                    } else {
                        obstacleImage = getBiomeTexture(textures.airObstacle2, textures.snowAirObstacle2, textures.lavaAirObstacle2);
                    }
                    
                    // Flip the air obstacle to face left
                    // Save current transform state
                    ctx.save();
                    // Translate to the position where we want to draw the image
                    ctx.translate(obstacle.x + obstacle.width, obstacle.y);
                    // Scale by -1 in the horizontal direction to flip
                    ctx.scale(-1, 1);
                    // Draw the image at the origin (0,0) with the desired dimensions
                    ctx.drawImage(
                        obstacleImage,
                        0,
                        0,
                        obstacle.width,
                        obstacle.height
                    );
                    // Restore the transform state
                    ctx.restore();
                } else {
                    // Normal drawing for ground obstacles based on biome
                    if (obstacle.height == 35) { // Large ground obstacle
                        obstacleImage = getBiomeTexture(textures.largeObstacle, textures.snowLargeObstacle, textures.lavaLargeObstacle);
                    } else { // Small ground obstacle
                        obstacleImage = getBiomeTexture(textures.smallObstacle, textures.snowSmallObstacle, textures.lavaSmallObstacle);
                    }
                    
                    ctx.drawImage(
                        obstacleImage,
                        obstacle.x,
                        obstacle.y,
                        obstacle.width,
                        obstacle.height
                    );
                }
            } else {
                // Fallback with biome-appropriate colors
                if (currentBiome === 'snow') {
                    ctx.fillStyle = '#e0f0ff'; // Light blue-white for snow
                } else if (currentBiome === 'lava') {
                    ctx.fillStyle = '#ff6600'; // Orange for lava
                } else {
                    ctx.fillStyle = '#f0f0f0'; // Default light grey
                }
                
                ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
                
                // Add some basic animation details for air obstacles even in fallback mode
                if (obstacle.type === 'air') {
                    // Draw wing in different positions based on animation frame
                    if (currentBiome === 'snow') {
                        ctx.fillStyle = '#c0d0e0'; // Light blue-grey for snow
                    } else if (currentBiome === 'lava') {
                        ctx.fillStyle = '#ff9900'; // Bright orange for lava
                    } else {
                        ctx.fillStyle = '#a0a0a0'; // Default grey
                    }
                    
                    if (obstacle.animationFrame === 0) {
                        // Wing level
                        ctx.beginPath();
                        ctx.moveTo(obstacle.x + 20, obstacle.y + 10);
                        ctx.lineTo(obstacle.x + 10, obstacle.y + 10);
                        ctx.lineTo(obstacle.x + 20, obstacle.y + 15);
                        ctx.fill();
                    } else if (obstacle.animationFrame === 1) {
                        // Wing half up
                        ctx.beginPath();
                        ctx.moveTo(obstacle.x + 20, obstacle.y + 10);
                        ctx.lineTo(obstacle.x + 10, obstacle.y + 5);
                        ctx.lineTo(obstacle.x + 20, obstacle.y + 15);
                        ctx.fill();
                    } else {
                        // Wing full up
                        ctx.beginPath();
                        ctx.moveTo(obstacle.x + 20, obstacle.y + 10);
                        ctx.lineTo(obstacle.x + 10, obstacle.y);
                        ctx.lineTo(obstacle.x + 20, obstacle.y + 15);
                        ctx.fill();
                    }
                    
                    // Eye - different color for lava biome
                    ctx.fillStyle = currentBiome === 'lava' ? '#ffff00' : '#000';
                    ctx.beginPath();
                    ctx.arc(obstacle.x + 37, obstacle.y + 11, 1, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        });
    }

    function drawClouds() {
        clouds.forEach(cloud => {
            if (texturesReady) {
                // Get cloud texture based on biome
                const cloudTexture = getBiomeTexture(textures.cloud, textures.snowCloud, textures.lavaCloud);
                
                ctx.drawImage(
                    cloudTexture,
                    cloud.x,
                    cloud.y,
                    cloud.width,
                    cloud.height
                );
            } else {
                // Fallback with biome-appropriate colors
                if (currentBiome === 'snow') {
                    ctx.fillStyle = '#e0e0ff'; // Light blue-white for snow
                } else if (currentBiome === 'lava') {
                    ctx.fillStyle = '#444444'; // Dark grey for ash clouds
                } else {
                    ctx.fillStyle = '#404040'; // Default grey
                }
                
                ctx.beginPath();
                ctx.ellipse(
                    cloud.x + cloud.width / 2,
                    cloud.y + cloud.height / 2,
                    cloud.width / 2,
                    cloud.height / 2,
                    0, 0, Math.PI * 2
                );
                ctx.fill();
                
                // Add orange glow to lava clouds
                if (currentBiome === 'lava') {
                    ctx.fillStyle = 'rgba(255, 102, 0, 0.3)';
                    ctx.beginPath();
                    ctx.ellipse(
                        cloud.x + cloud.width / 2,
                        cloud.y + cloud.height / 2 + 10,
                        cloud.width / 2 - 5,
                        cloud.height / 2 - 5,
                        0, 0, Math.PI * 2
                    );
                    ctx.fill();
                }
            }
        });
    }

    function drawDroppings() {
        droppings.forEach(dropping => {
            // Check if it's an ember (has negative speed)
            if (dropping.speed < 0) {
                // Draw rising ember
                const gradient = ctx.createRadialGradient(
                    dropping.x + dropping.width/2, 
                    dropping.y + dropping.height/2, 
                    0, 
                    dropping.x + dropping.width/2, 
                    dropping.y + dropping.height/2, 
                    dropping.width
                );
                
                gradient.addColorStop(0, `rgba(255, 255, 0, ${dropping.opacity})`);
                gradient.addColorStop(0.6, `rgba(255, 100, 0, ${dropping.opacity * 0.8})`);
                gradient.addColorStop(1, `rgba(255, 0, 0, 0)`);
                
                ctx.fillStyle = gradient;
                ctx.beginPath();
                ctx.arc(
                    dropping.x + dropping.width/2, 
                    dropping.y + dropping.height/2, 
                    dropping.width, 
                    0, 
                    Math.PI * 2
                );
                ctx.fill();
                
                // Update ember properties
                dropping.opacity -= 0.01;

            } else if (texturesReady) {
                let droppingImage;
                if (dropping.onGround) {
                    droppingImage = getBiomeTexture(textures.droppingGround, textures.snowDroppingGround, textures.lavaDroppingGround);
                } else {
                    droppingImage = getBiomeTexture(textures.dropping, textures.snowDropping, textures.lavaDropping);
                }
                
                const width = dropping.onGround ? dropping.width + 10 : dropping.width;
                const height = dropping.onGround ? dropping.height - 3 : dropping.height;
                const x = dropping.onGround ? dropping.x - 1 : dropping.x;
                const y = dropping.onGround ? dropping.y + 3 : dropping.y;
                
                ctx.drawImage(
                    droppingImage,
                    x,
                    y,
                    width,
                    height
                );
            } else {
                // Fallback colors based on biome
                if (currentBiome === 'snow') {
                    ctx.fillStyle = '#e0e0ff'; // Light blue-white for snow
                } else if (currentBiome === 'lava') {
                    ctx.fillStyle = '#ff5500'; // Bright orange-red for lava
                } else {
                    ctx.fillStyle = '#a0a0a0'; // Default grey
                }
                
                if (dropping.onGround) {
                    // When on ground, make it slightly wider and flatter
                    ctx.fillRect(dropping.x - 1, dropping.y + 3, dropping.width + 10, dropping.height - 3);
                } else {
                    // While falling
                    ctx.fillRect(dropping.x, dropping.y, dropping.width, dropping.height);
                }
            }
        });
    }

    function draw() {
        // Clear canvas with biome-appropriate color
        if (currentBiome === 'snow') {
            ctx.fillStyle = '#c0e0ff'; // Light blue for snow biome
        } else if (currentBiome === 'lava') {
            ctx.fillStyle = '#3a1a1a'; // Dark red-brown for lava biome
        } else {
            ctx.fillStyle = '#2a2a2a'; // Default dark grey
        }
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        if (texturesReady) {
            // Draw background with texture according to biome
            const backgroundTexture = getBiomeTexture(textures.background, textures.snowBackground, textures.lavaBackground);
            if (backgroundTexture.complete) {
                
                    ctx.drawImage(backgroundTexture, 0, 0, canvas.width, canvas.height);
            }
        }
        
        // Draw game elements
        drawHorizon();
        drawGround();
        drawClouds();
        drawObstacles();
        drawDroppings();
        drawPlayer();
        
        // Draw transition overlay if active
        if (transitionActive) {
            // Select overlay color based on target biome
            let overlayColor;
            if (targetBiome === 'snow') {
                overlayColor = `rgba(255, 255, 255, ${transitionAlpha})`;
                // Draw snow particles during transition
                if (transitionAlpha > 0.4) {
                    drawSnowTransition();
                }
            } else if (targetBiome === 'lava') {
                overlayColor = `rgba(255, 120, 20, ${transitionAlpha * 0.7})`;
                // Draw flame effect only for lava biome transition
                if (transitionAlpha > 0.4) {
                    drawFlameEffect();
                }
            } else {
                // Default biome transition (dawn/sunset effect)
                overlayColor = `rgba(255, 200, 100, ${transitionAlpha * 0.5})`;
                if (transitionAlpha > 0.4) {
                    drawDefaultTransition();
                }
            }
            
            ctx.fillStyle = overlayColor;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
    }

    // Load textures
    function loadTextures() {
        let loadTimeout;
       
        // Set a timeout to continue even if all textures don't load
        loadTimeout = setTimeout(() => {
            if (!texturesReady) {
                texturesReady = true;
                initializeGame(); // Initialize even if not all textures loaded
            }
        }, 5000); // 5 seconds timeout
       
        // Preload counter to track texture loading progress
        let preloadedImages = 0;
       
        // Check if all textures are loaded
        function checkAllTexturesLoaded() {
            preloadedImages++;
            if (preloadedImages >= totalTextures) {
                clearTimeout(loadTimeout);
                texturesReady = true;
                initializeGame();
            }
        }
       
        // Load each texture
        for (const key in textures) {
            textures[key] = new Image();
            textures[key].onload = checkAllTexturesLoaded;
            textures[key].onerror = checkAllTexturesLoaded; // Count errors as loaded to continue
            textures[key].src = texturePaths[key];
        }
    }

    // Initialize game elements and draw initial scene
    function initializeGame() {
       
        // Clear canvas with background color
        ctx.fillStyle = '#2a2a2a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
       
        if (texturesReady && textures.background.complete) {
           
                ctx.drawImage(textures.background, 0, 0, canvas.width, canvas.height);
        }
       
        // Draw the initial horizon and ground
        drawHorizon();
        drawGround();
        drawPlayer();
        drawClouds();
    }

    function animate() {
        if (!gameActive) return;
       
        // Update ground offset for sliding effect
        groundOffset -= speed;
        // Reset when the offset exceeds the texture width
        if (textures.ground.complete && Math.abs(groundOffset) >= textures.ground.width) {
            groundOffset += textures.ground.width;
        }
        
        updatePlayer();
        updateObstacles();
        updateClouds();
        updateDroppings();
        updateBirdAnimations();
        updateScore();
        updateBiome(); 
        checkCollision();
        draw();
        
        requestAnimationFrame(animate);
    }

    // Update function to handle droppings
    function updateDroppings() {
        droppings = droppings.filter(dropping => {
            // Handle embers (rising particles)
            if (dropping.speed < 0) {
                dropping.y += dropping.speed;
                
                // Reduce opacity as it rises
                dropping.opacity -= 0.01;
                
                // Remove if it's almost invisible or above screen
                return dropping.opacity > 0.1 && dropping.y > 0;
            }
            
            // Regular dropping logic
            if (!dropping.onGround) {
                dropping.y += dropping.speed;
               
                // Check if it hits the ground
                if (dropping.y + dropping.height >= ground.y) {
                    dropping.y = ground.y - dropping.height; // Position it exactly on the ground
                    dropping.onGround = true; // Mark as on ground
                }
            }
            
            // Move with the game speed when on ground
            if (dropping.onGround) {
                dropping.x -= speed;
            }
           
            // Remove only if it goes off screen to the left or is too faded
            return dropping.x > -dropping.width;
        });
    }

    // Add a new function to update bird animations
    function updateBirdAnimations() {
        obstacles.forEach(obstacle => {
            if (obstacle.type === 'air') {
                // Increment animation counter
                obstacle.animationCounter++;
               
                // Change frame when counter reaches animation speed
                if (obstacle.animationCounter >= obstacle.animationSpeed) {
                    // Reset counter
                    obstacle.animationCounter = 0;
                   
                    // Move to next frame (0 -> 1 -> 2 -> 0)
                    obstacle.animationFrame = (obstacle.animationFrame + 1) % 3;
                }
            }
        });
    }

    // Helper function to get the appropriate texture based on current biome
    function getBiomeTexture(defaultTexture, snowTexture, lavaTexture) {
        if (currentBiome === 'snow') return snowTexture;
        if (currentBiome === 'lava') return lavaTexture;
        return defaultTexture;
    }

    // Check and update biome based on score
    function updateBiome() {
        // Calculate which biome we should be in based on score
        const calculatedBiomeIndex = Math.floor(score / BIOME_TRANSITION_SCORE) % BIOME_CYCLE.length;
        const nextBiome = BIOME_CYCLE[calculatedBiomeIndex];
        
        // If we need to change biome and no transition is active
        if (!transitionActive && nextBiome !== currentBiome) {
            transitionActive = true;
            targetBiome = nextBiome;
            targetBiomeIndex = calculatedBiomeIndex;
        }
        
        // Handle transition effect
        if (transitionActive) {
            // Increase alpha during first half of transition
            if (transitionAlpha < 1 && currentBiome !== targetBiome) {
                transitionAlpha += TRANSITION_SPEED;
                if (transitionAlpha >= 1) {
                    // Switch biome at peak of transition
                    currentBiome = targetBiome;
                    currentBiomeIndex = targetBiomeIndex;

                    if (currentBiome === 'default') {
                        speed += 0.5;
                    }
                    // Special effects for each biome entry
                    if (currentBiome === 'lava') {
                        // Create more dramatic clouds for lava environment
                        for (let i = 0; i < 5; i++) {
                            createCloud(true); // Force cloud creation
                        }
                    }
                }
            } 
            // Decrease alpha during second half of transition
            else if (currentBiome === targetBiome) {
                transitionAlpha -= TRANSITION_SPEED;
                if (transitionAlpha <= 0) {
                    // End transition
                    transitionActive = false;
                    transitionAlpha = 0;
                }
            }
        }
        
        // Additional lava biome effects when active
        if (currentBiome === 'lava' && !transitionActive) {
            // Occasionally create embers from ground
            if (Math.random() < 0.01) {
                createEmber();
            }
        }
    }
    
    // Helper function to create rising embers for lava biome
    function createEmber() {

        if (currentBiome !== 'lava') return;
        
        const ember = {
            x: Math.random() * canvas.width,
            y: ground.y,
            width: 3,
            height: 3,
            speed: -1 - Math.random() * 2, 
            opacity: 1,
        };
        
        droppings.push(ember);
    }
    
    // Helper function to draw flame effect during transition
    function drawFlameEffect() {
        // Only do flame effect for lava biome
        if (BIOME_CYCLE[targetBiomeIndex] !== 'lava') return;
        
        for (let i = 0; i < 15; i++) {
            const x = Math.random() * canvas.width;
            const height = 50 + Math.random() * 70;
            const width = 15 + Math.random() * 30;
            
            // Create flame gradient
            const flameGradient = ctx.createLinearGradient(x, canvas.height, x, canvas.height - height);
            flameGradient.addColorStop(0, '#ff4500');   // Orange-red at bottom
            flameGradient.addColorStop(0.7, '#ff9500'); // Orange in middle
            flameGradient.addColorStop(1, '#ffdf00');   // Yellow at top
            
            ctx.fillStyle = flameGradient;
            
            // Draw flame shape
            ctx.beginPath();
            ctx.moveTo(x - width/2, canvas.height);
            ctx.quadraticCurveTo(x + width/4, canvas.height - height/2, x, canvas.height - height);
            ctx.quadraticCurveTo(x - width/4, canvas.height - height/2, x + width/2, canvas.height);
            ctx.closePath();
            ctx.fill();
            
            // Add glow effect
            ctx.fillStyle = 'rgba(255, 200, 0, 0.2)';
            ctx.beginPath();
            ctx.arc(x, canvas.height - height/2, width, 0, Math.PI * 2);
            ctx.fill();
        }

        // Reset shadow
        ctx.shadowBlur = 0;
    }

    // Helper function for snow transition effect
    function drawSnowTransition() {
        ctx.fillStyle = '#ffffff';
        for (let i = 0; i < 100; i++) {
            const x = Math.random() * canvas.width;
            const y = Math.random() * canvas.height;
            const size = 1 + Math.random() * 3;
            
            ctx.beginPath();
            ctx.arc(x, y, size, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    // Helper function for default biome transition
    function drawDefaultTransition() {
        // Draw sun rays
        ctx.save();
        ctx.globalAlpha = transitionAlpha * 0.8;
        
        const sunX = canvas.width * 0.7;
        const sunY = 50;
        const sunRadius = 30;
        
        // Draw sun
        const sunGradient = ctx.createRadialGradient(
            sunX, sunY, 0,
            sunX, sunY, sunRadius * 2
        );
        sunGradient.addColorStop(0, 'rgba(255, 230, 130, 1)');
        sunGradient.addColorStop(0.5, 'rgba(255, 150, 50, 0.8)');
        sunGradient.addColorStop(1, 'rgba(255, 100, 50, 0)');
        
        ctx.fillStyle = sunGradient;
        ctx.beginPath();
        ctx.arc(sunX, sunY, sunRadius * 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw rays
        ctx.strokeStyle = 'rgba(255, 200, 100, 0.4)';
        ctx.lineWidth = 2;
        
        for (let i = 0; i < 12; i++) {
            const angle = i * Math.PI / 6;
            const length = sunRadius * 2 + Math.random() * 100;
            
            ctx.beginPath();
            ctx.moveTo(
                sunX + Math.cos(angle) * sunRadius,
                sunY + Math.sin(angle) * sunRadius
            );
            ctx.lineTo(
                sunX + Math.cos(angle) * length,
                sunY + Math.sin(angle) * length
            );
            ctx.stroke();
        }
        
        ctx.restore();
    }

        loadTextures();

});







