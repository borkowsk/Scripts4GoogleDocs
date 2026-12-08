// Przełącznik „Automatyczna renumeracja”:
// Włącz automatyczną renumerację — tworzy cykliczny wyzwalacz czasowy 
// (co 1 minutę) dla wybranego dokumentu i zapisuje stan w PropertiesService 
// (dla konkretnego ID dokumentu).
// Wyłącz automatyczną renumerację — usuwa ten wyzwalacz.
// Ochrona przed zbędną pracą: funkcja wywoływana przez wyzwalacz najpierw 
// sprawdza, czy numery faktycznie wymagają aktualizacji 
// (np. czy przybył/zniknął akapit lub zmieniła się kolejność) i dopiero 
// wtedy modyfikuje dokument.

const PROP_AUTO_RENUMBER_PREFIX = 'AUTO_RENUMBER_';
const HANDLER_AUTO_RENUMBER = 'autoRenumberTick';

function onOpen() {
  const ui = DocumentApp.getUi();
  const menu = ui.createAddonMenu();

  menu
    .addItem('Numeruj cały dokument', 'numberAllParagraphs')
    .addItem('Usuń numery z dokumentu', 'removeNumbersFromAll')
    .addSeparator();

  if (isAutoRenumberEnabled()) {
    menu.addItem('Wyłącz automatyczną renumerację', 'disableAutoRenumber');
  } else {
    menu.addItem('Włącz automatyczną renumerację', 'enableAutoRenumber');
  }

  menu
    .addSeparator()
    .addItem('Otwórz panel szybkiego startu', 'showQuickSidebar')
    .addToUi();
}

function getDocPropertyKey() {
  const docId = DocumentApp.getActiveDocument().getId();
  return PROP_AUTO_RENUMBER_PREFIX + docId;
}

function isAutoRenumberEnabled() {
  try {
    const key = getDocPropertyKey();
    return PropertiesService.getUserProperties().getProperty(key) === 'true';
  } catch (e) {
    return false;
  }
}

function enableAutoRenumber() {
  const doc = DocumentApp.getActiveDocument();
  const docId = doc.getId();
  const key = PROP_AUTO_RENUMBER_PREFIX + docId;

  removeTriggersForHandler(HANDLER_AUTO_RENUMBER);

  ScriptApp.newTrigger(HANDLER_AUTO_RENUMBER)
    .timeBased()
    .everyMinutes(1)
    .create();

  PropertiesService.getUserProperties().setProperty(key, 'true');

  // Odśwież menu i wykonaj pierwsze przeliczenie od razu
  numberAllParagraphs();
  onOpen();
  DocumentApp.getUi().alert('Włączono automatyczną renumerację (sprawdzanie co 1 minutę).');
}

function disableAutoRenumber() {
  const docId = DocumentApp.getActiveDocument().getId();
  const key = PROP_AUTO_RENUMBER_PREFIX + docId;

  removeTriggersForHandler(HANDLER_AUTO_RENUMBER);
  PropertiesService.getUserProperties().setProperty(key, 'false');

  onOpen();
  DocumentApp.getUi().alert('Wyłączono automatyczną renumerację.');
}

function removeTriggersForHandler(handlerName) {
  const triggers = ScriptApp.getProjectTriggers();
  for (let i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === handlerName) {
      ScriptApp.deleteTrigger(triggers[i]);
    }
  }
}

// Uwaga: wyzwalacze czasowe działają bez "aktywnego dokumentu",
// dlatego w tym podejściu najbezpieczniej uruchamiać je dla konkretnego ID dokumentu.
// Jeśli używasz skryptu w wielu dokumentach, przechowuj ID ostatniego aktywnego pliku.
function autoRenumberTick() {
  const props = PropertiesService.getUserProperties();
  const allProps = props.getProperties();

  const activeDocIds = Object.keys(allProps)
    .filter((k) => k.startsWith(PROP_AUTO_RENUMBER_PREFIX) && allProps[k] === 'true')
    .map((k) => k.slice(PROP_AUTO_RENUMBER_PREFIX.length));

  for (let i = 0; i < activeDocIds.length; i++) {
    renumberDocumentById(activeDocIds[i]);
  }
}

function isSkippableParagraph(paragraph) {
  if (!paragraph) return true;

  const type = paragraph.getType();
  if (type === DocumentApp.ElementType.LIST_ITEM || type !== DocumentApp.ElementType.PARAGRAPH) {
    return true;
  }

  const heading = paragraph.getHeading();
  if (heading !== DocumentApp.ParagraphHeading.NORMAL) {
    return true;
  }

  const text = paragraph.getText();
  return !text || text.trim().length === 0;
}

function applyNumberingToBody(body) {
  const paragraphs = body.getParagraphs();
  let counter = 1;
  const prefixRegex = /^\(\d+\)\s+/;

  for (let i = 0; i < paragraphs.length; i++) {
    const p = paragraphs[i];
    if (isSkippableParagraph(p)) {
      continue;
    }

    const currentText = p.getText();
    const expectedPrefix = '(' + counter + ') ';

    if (currentText.startsWith(expectedPrefix)) {
      counter++;
      continue;
    }

    if (prefixRegex.test(currentText)) {
      p.replaceText('^\\(\\d+\\)\\s+', expectedPrefix);
    } else {
      const firstChild = p.getNumChildren() > 0 ? p.getChild(0) : null;
      if (firstChild && firstChild.getType() === DocumentApp.ElementType.TEXT) {
        firstChild.asText().insertText(0, expectedPrefix);
      } else {
        p.insertText(0, expectedPrefix);
      }
    }

    counter++;
  }
}

function renumberDocumentById(docId) {
  try {
    const doc = DocumentApp.openById(docId);
    applyNumberingToBody(doc.getBody());
    doc.saveAndClose();
  } catch (e) {
    // np. brak dostępu lub usunięty plik
  }
}

function numberAllParagraphs() {
  const doc = DocumentApp.getActiveDocument();
  applyNumberingToBody(doc.getBody());
}

function removeNumbersFromAll() {
  const body = DocumentApp.getActiveDocument().getBody();
  const paragraphs = body.getParagraphs();
  const prefixRegex = /^\(\d+\)\s+/;

  for (let i = 0; i < paragraphs.length; i++) {
    const p = paragraphs[i];
    if (p && prefixRegex.test(p.getText())) {
      p.replaceText('^\\(\\d+\\)\\s+', '');
    }
  }
}

function showQuickSidebar() {
  const html = HtmlService.createHtmlOutputFromFile('Sidebar')
    .setTitle('Numerowanie akapitów');
  DocumentApp.getUi().showSidebar(html);
}

