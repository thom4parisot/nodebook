'use strict';

module.exports = function hashScrollExtension () {

  this.docinfoProcessor(function(){
    this.process(({backend}) => {
      if (backend !== 'html5') {
        return '';
      }

      return `<script type="module">
const toc = document.getElementById('toc');
const links = [...document.querySelectorAll('#toc li > a[href^="#"]')];
const end = document.querySelector('section.next li:last-child');
const passed = new Set();

const onChange = entries => {
  entries.forEach(({isIntersecting, target}) => {
    isIntersecting ? passed.add(target) : passed.delete(target);
  });

  // on lit la section du dernier titre passé en haut de l'écran, ou la toute dernière en bas de page
  const current = (passed.has(end) ? links.length : passed.size) - 1;
  links.forEach((link, i) => link.parentElement.classList.toggle('active', i === current));
  current >= 0 && reveal(links[current]);
};

// fait défiler le sommaire seul : scrollIntoView() ferait aussi bouger la page sur téléphone
const reveal = link => {
  const {top, bottom} = link.getBoundingClientRect();
  const box = toc.getBoundingClientRect();

  if (top < box.top || bottom > box.bottom) {
    toc.scrollTop += top - box.top - toc.clientHeight / 2;
  }
};

// un titre est passé dans les 3 % du haut : un clic l'arrête à 2 % (scroll-margin-top, book.css)
const titles = new IntersectionObserver(onChange, {rootMargin: '999999px 0px -97% 0px'});
links.forEach(({hash}) => titles.observe(document.getElementById(decodeURIComponent(hash.slice(1)))));
end && new IntersectionObserver(onChange).observe(end);
</script>`;
    });
  });
};
