'use strict';

module.exports = function hashScrollExtension () {

  this.docinfoProcessor(function(){
    this.process(({backend}) => {
      if (backend !== 'html5') {
        return '';
      }

      return `<script type="module">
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
};

const titles = new IntersectionObserver(onChange, {rootMargin: '999999px 0px -99% 0px'});
links.forEach(({hash}) => titles.observe(document.getElementById(decodeURIComponent(hash.slice(1)))));
end && new IntersectionObserver(onChange).observe(end);
</script>
<style type="text/css">
#toc li.active > a[href^="#"] {
  font-weight: bold;
}
#toc li.active > a[href^="#"]::before {
  content: "▶ ";
  display: inline-block;
  position: absolute;
  margin-left: -1.2em;
  font-size: .8em;
  margin-top: 3px;
}
</style>`;
    });
  });
};
