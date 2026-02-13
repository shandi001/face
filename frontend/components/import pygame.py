import pygame
import random

# 1. Inisialisasi
pygame.init()
WIDTH, HEIGHT = 380, 420
screen = pygame.display.set_mode((WIDTH, HEIGHT))
clock = pygame.time.Clock()

# 2. Warna & Ukuran
BLACK = (0, 0, 0)
YELLOW = (255, 255, 0)
BLUE = (0, 0, 255)
WHITE = (255, 255, 255)
RED = (255, 0, 0)
TILE_SIZE = 20

# 3. Labirin (1=Dinding, 0=Titik, 2=Kosong)
MAZE = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,0,1,1,1,0,1,0,1,1,1,0,1,1,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,0,1,0,1,1,1,1,1,0,1,0,1,1,0,1],
    [1,0,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
]

# 4. Variabel Pemain & Musuh
player_x, player_y = 1, 1
enemy_x, enemy_y = 17, 5  # Posisi awal hantu
score = 0
move_counter = 0 # Untuk mengatur kecepatan hantu

def draw_maze():
    for row in range(len(MAZE)):
        for col in range(len(MAZE[row])):
            x, y = col * TILE_SIZE, row * TILE_SIZE
            if MAZE[row][col] == 1:
                pygame.draw.rect(screen, BLUE, (x, y, TILE_SIZE, TILE_SIZE))
            elif MAZE[row][col] == 0:
                pygame.draw.circle(screen, WHITE, (x + TILE_SIZE//2, y + TILE_SIZE//2), 2)

# 5. Game Loop
running = True
game_over = False

while running:
    screen.fill(BLACK)
    
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            running = False
        
        if not game_over:
            if event.type == pygame.KEYDOWN:
                new_x, new_y = player_x, player_y
                if event.key == pygame.K_LEFT: new_x -= 1
                if event.key == pygame.K_RIGHT: new_x += 1
                if event.key == pygame.K_UP: new_y -= 1
                if event.key == pygame.K_DOWN: new_y += 1
                
                if MAZE[new_y][new_x] != 1:
                    player_x, player_y = new_x, new_y

    if not game_over:
        # Logika Pergerakan Hantu (Dijalankan setiap 10 frame agar tidak terlalu cepat)
        move_counter += 1
        if move_counter > 10:
            target_x, target_y = enemy_x, enemy_y
            # Hantu mencoba mendekati koordinat Player
            if enemy_x < player_x: target_x += 1
            elif enemy_x > player_x: target_x -= 1
            elif enemy_y < player_y: target_y += 1
            elif enemy_y > player_y: target_y -= 1
            
            # Cek tabrakan dinding untuk hantu
            if MAZE[target_y][target_x] != 1:
                enemy_x, enemy_y = target_x, target_y
            move_counter = 0

        # Cek Tabrakan dengan Musuh
        if player_x == enemy_x and player_y == enemy_y:
            game_over = True

        # Logika Makan Titik
        if MAZE[player_y][player_x] == 0:
            MAZE[player_y][player_x] = 2
            score += 10

    # Menggambar Objek
    draw_maze()
    # Gambar Pac-Man
    pygame.draw.circle(screen, YELLOW, (player_x * TILE_SIZE + 10, player_y * TILE_SIZE + 10), 8)
    # Gambar Hantu (Musuh)
    pygame.draw.rect(screen, RED, (enemy_x * TILE_SIZE + 2, enemy_y * TILE_SIZE + 2, 16, 16))
    
    # Teks Skor & Status
    font = pygame.font.SysFont("Arial", 18)
    score_text = font.render(f"Score: {score}", True, WHITE)
    screen.blit(score_text, (10, HEIGHT - 30))
    
    if game_over:
        over_text = font.render("GAME OVER! Tekan silang untuk keluar", True, RED)
        screen.blit(over_text, (WIDTH//2 - 140, HEIGHT//2))

    pygame.display.flip()
    clock.tick(30)

pygame.quit()