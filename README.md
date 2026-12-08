# Scripts4GoogleDocs
Skrypty do używania w google docs/Scripts for use in Google Docs
->> https://gemini.google.com/app/8d91636651ce5710?utm_source=app_launcher&utm_medium=owned&utm_campaign=base_all

## Algorytm umieszczenia skryptu w dokumencie Google Docs

* **Otwórz dokument docelowy w Google Docs**.

* **Uruchom edytor skryptów**: wybierz z górnego menu Rozszerzenia → Apps Script. Otworzy się nowa karta z projektem przypisanym do tego dokumentu.

* **Wklej kod serwera** (Kod.gs):
	- Zaznacz całą zawartość domyślnego pliku Kod.gs (lub Code.gs) i usuń ją.
	- Wklej	 gotowy kod skryptu (wersję z numerowaniem całego dokumentu i opcją automatycznej renumeracji).
	- Zapisz plik (Ctrl+S lub Cmd+S).

* **Dodaj plik panelu bocznego** (Sidebar.html) — opcjonalnie:
	- Jeśli chcesz korzystać z panelu bocznego, w panelu Pliki po lewej stronie kliknij + obok nagłówka Pliki i wybierz HTML.
	- Wpisz nazwę dokładnie Sidebar (Apps Script sam dopisze .html).
	- Usuń domyślną zawartość pliku, wklej kod interfejsu Sidebar.html i zapisz (Ctrl+S lub Cmd+S).

* **Nadaj uprawnienia przy pierwszym uruchomieniu**:
	- Wróć do karty z dokumentem Google Docs i odśwież stronę (F5 lub Ctrl+R / Cmd+R), aby załadowało się nowe menu.
	- W oknie autoryzacji wybierz swoje konto Google, kliknij Zaawansowane (jeśli pojawi się ostrzeżenie o niezweryfikowanej aplikacji), następnie Przejdź do [nazwa projektu] (niebezpieczne) i zatwierdź uprawnienia.
	- Po zatwierdzeniu uruchom pozycję z menu ponownie (pierwsze kliknięcie kończy tylko proces autoryzacji).

* **Przetestuj działanie**:
	- Sprawdź, czy na początku akapitów zwykłego tekstu pojawiły się numery (1) , (2)  itd., a nagłówki, puste akapity i listy pozostały bez numerów.
	- Opcjonalnie włącz Włącz automatyczną renumerację z menu lub panelu bocznego, gdy aktywnie edytujesz dokument, i wyłącz ją po zakończeniu pracy.
	
## Jak umieszczać skrypt łatwo w wielu plikach	
	
Narzędzie **clasp** (Command Line Apps Script Projects) pozwala trzymać pliki Kod.gs i Sidebar.html lokalnie na dysku i wysyłać je do dowolnego projektu powiązanego z dokumentem Google Docs jednym poleceniem.

### **1\. Jednorazowa konfiguracja środowiska (robisz tylko raz)**

> 1. **Zainstaluj Node.js**, jeśli jeszcze go nie masz (wraz z nim instaluje się npm).  

> 2. **Zainstaluj clasp globalnie** w terminalu:  
```bash  
        $   npm install \-g @google/clasp
```

> 3. **Włącz obsługę Google Apps Script API** na swoim koncie Google:  
   * Wejdź na \[script.google.com/home/usersettings\](https\://script.google.com/home/usersettings).  
   * Przełącz **Google Apps Script API** na **Włączone**.  

> 4. **Zaloguj się z terminala:**  
``` Bash  
	$    clasp login
```
>    Otworzy się przeglądarka — zaloguj się na swoje konto Google i zaakceptuj uprawnienia.

### **2\. Przygotowanie lokalnego katalogu ze źródłami**

Utwórz na dysku jeden główny folder z Twoim kodem (np. \~/docs-numbering-addon) i umieść w nim swoje pliki:

```Plaintext  
docs-numbering-addon/  
├── Kod.gs  
└── Sidebar.html
```

*(Uwaga: lokalnie clasp obsługuje zarówno rozszerzenie .gs, jak i .js — w chmurze Apps Script oba trafiają jako pliki skryptowe).*

### **3\. Podpięcie dokumentu Google Docs i wypchnięcie plików**

Dla każdego dokumentu, do którego chcesz wrzucić wtyczkę, wykonujesz prostą sekwencję:

> 1. **Utwórz projekt Apps Script w dokumencie:**  
   * Otwórz dokument w Google Docs → **Rozszerzenia → Apps Script**.  
   * W edytorze skryptów wejdź w **Ustawienia projektu** (ikona koła zębatego po lewej) i skopiuj **Identyfikator skryptu** (Script ID).  

> 2. **Połącz lokalny folder z tym konkretnym projektem:**  
>    W terminalu, będąc w folderze docs-numbering-addon, utwórz lub nadpisz plik .clasp.json poleceniem:  
```Bash  
	$    echo '{"scriptId":"WKLEJ_TUTAJ_SCRIPT_ID","rootDir":"."}' > .clasp.json
```
>    *(Alternatywnie możesz użyć clasp clone WKLEJ\_TUTAJ\_SCRIPT\_ID w pustym podfolderze, ale nadpisanie .clasp.json w jednym katalogu źródłowym pozwala trzymać pojedynczą kopię plików Kod.gs i Sidebar.html).*  

> 3. **Wypchnij pliki do Google Apps Script:**  
```Bash  
	$   clasp push --force
```
>    Flaga `--force` nadpisuje domyślny, pusty plik Kod.gs w nowym projekcie oraz wysyła Sidebar.html i appsscript.json (jeśli istnieje).  

> 4. **Uruchom w dokumencie:**  
   * Odśwież kartę z dokumentem Google Docs (F5).  
   * Wybierz **Rozszerzenia → \[nazwa projektu\] → Numeruj cały dokument** i przy pierwszym uruchomieniu zatwierdź uprawnienia.

### **4\. Prosty skrypt powłoki (opcjonalnie — jeszcze szybciej)**

Jeśli często podpinasz ten kod do nowych plików, możesz zapisać w katalogu docs-numbering-addon mały skrypt deploy.sh:

```bash  
#!/usr/bin/env bash  
set -e

if [ -z "$1" ]; then  
  echo "Użycie: ./deploy.sh <SCRIPT_ID>"  
  exit 1  
fi

cat > .clasp.json <<EOF  
{  
  "scriptId": "$1",  
  "rootDir": "."  
}  
EOF

clasp push --force  
echo "Gotowe! Odśwież dokument Google Docs."
```

Nadaj mu prawa wykonywania (chmod \+x deploy.sh), a potem dla każdego nowego dokumentu wystarczy skopiować jego Script ID i wpisać w terminalu:

```Bash  
./deploy.sh 1aBcDeFgHiJkLmNoPqRsTuVwXyZ...
```

### **Na co uważać przy clasp push**

> * **Plik appsscript.json:** przy pierwszym clasp pull lub clasp push Google generuje plik manifestu appsscript.json (strefa czasowa, wersja środowiska V8). Warto zostawić go w folderze, żeby przy kolejnych wdrożeniach nie resetować ustawień projektu.  

> * **Kolejność w jednym folderze:** ponieważ .clasp.json wskazuje na jeden scriptId naraz, jeśli w przyszłości zaktualizujesz Kod.gs i zechcesz zaktualizować 3 różne dokumenty, po prostu wywołujesz ./deploy.sh \<ID\_1\>, ./deploy.sh \<ID\_2\>, ./deploy.sh \<ID\_3\>.
