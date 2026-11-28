# Zegar Światowy (World Clock)

Aplikacja internetowa wyświetlająca czas na świecie z **czasem uniwersalnym (UTC)** jako głównym punktem odniesienia.

## Funkcje
- **Główny zegar UTC (Coordinated Universal Time)**:
  - Duży, czytelny wyświetlacz cyfrowy (godziny, minuty, sekundy).
  - Pełna data w języku polskim.
  - Wskaźnik postępu doby UTC (0-100%).
  - Wskaźnik pory dnia i nocy (ikona słońca / księżyca).
- **Zegary miast na świecie**:
  - Domyślnie: Warszawa, Londyn, Nowy Jork, Tokio, Sydney, Los Angeles.
  - Wyświetlanie lokalnego czasu, daty oraz różnicy względem UTC (np. `+2h względem UTC`, `-5h względem UTC`).
  - Wskaźnik dnia/nocy dla każdej strefy czasowej.
- **Dodawanie i usuwanie miast**:
  - Lista popularnych miast ze wszystkich kontynentów.
  - Możliwość dodawania własnych miast i usuwania zbędnych kart.
  - Zapisywanie konfiguracji w pamięci przeglądarki (`localStorage`).
- **Symulator / Przesuwanie czasu (Time Scrubber)**:
  - Suwak pozwalający przesuwać godzinę UTC i natychmiast sprawdzać odpowiednik w pozostałych strefach czasowych.
  - Szybki powrót do trybu na żywo jednym kliknięciem.
- **Format 24h / 12h**:
  - Przełącznik formatu czasu w nagłówku.

## Uruchomienie

### 1. Bezpośrednio w przeglądarce lub przez prosty serwer HTTP:
Wystarczy otworzyć plik `index.html` w dowolnej przeglądarce internetowej (np. Chrome, Firefox, Safari, Edge), albo uruchomić lokalny serwer:
```bash
python3 -m http.server 8000
```
Następnie przejść pod adres `http://localhost:8000`.

### 2. Za pomocą Docker Compose:
```bash
docker compose up -d --build
```
Aplikacja będzie dostępna pod adresem: `http://localhost:8081`.

## Wdrożenie na serwerze VPS (np. pod adresem IP na porcie 8081)
1. Skopiuj pliki projektu do katalogu `/opt/worldclock` na serwerze:
   ```bash
   rsync -avz --exclude '.git' ./ root@m-vps:/opt/worldclock/
   # lub przez git:
   # git clone https://github.com/chudymj/worldclock.git /opt/worldclock
   ```
2. Na serwerze upewnij się, że port 8081 jest otwarty w firewallu:
   ```bash
   sudo ufw allow 8081/tcp
   ```
3. Uruchom kontener:
   ```bash
   cd /opt/worldclock
   docker compose up -d --build
   ```
4. Aplikacja jest dostępna pod adresem `http://<IP_SERWERA>:8081`.

