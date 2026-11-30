(() => {
  'use strict';
  const search = document.querySelector('.book-search');
  const field = search.querySelector('input');
  const status = search.querySelector('[role="status"]');
  const chapters = [...document.querySelectorAll('.book-chapter')];
  let topicIndex;

  function applySearch() {
    const normalize = value => value.normalize('NFKC').toLocaleLowerCase(document.documentElement.lang);
    const terms = normalize(field.value.trim()).split(/\s+/).filter(Boolean);
    if (!topicIndex) {
      topicIndex = chapters.map(chapter => {
        const title = chapter.querySelector('h2').textContent;
        return [...chapter.querySelectorAll('.manual-topic')].map(topic => ({
          topic, content: normalize(title + ' ' + topic.textContent),
        }));
      });
    }
    let matches = 0;
    chapters.forEach((chapter, index) => {
      let visible = 0;
      topicIndex[index].forEach(({ topic, content }) => {
        topic.hidden = !terms.every(term => content.includes(term));
        if (!topic.hidden) visible++;
      });
      chapter.hidden = visible === 0;
      matches += visible;
    });
    const t = window.FileDeskI18n?.t;
    status.textContent = terms.length && t ? t(matches ? 'manual.matches' : 'manual.noMatches', { count: matches }) : '';
  }
  function indexLanguage() {
    topicIndex = null;
    applySearch();
    search.hidden = false;
  }
  field.addEventListener('input', applySearch);
  document.addEventListener('filedesk:language', indexLanguage);
  if (document.documentElement.dataset.languageReady) indexLanguage();
  document.addEventListener('filedesk:fragment', () => {
    if (field.value) {
      field.value = '';
      applySearch();
    }
  });
})();
