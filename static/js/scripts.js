const sectionNames = ['home', 'projects', 'experiments', 'reading', 'awards'];

async function getText(path) {
    const response = await fetch(path);
    if (!response.ok) throw new Error('Unable to load ' + path);
    return response.text();
}

function openHashTarget() {
    const id = location.hash.slice(1);
    const target = document.getElementById(id === 'hybrid' ? 'paper-catalog' : id);
    if (id === 'hybrid' || id === 'paper-catalog') {
        document.getElementById('paper-search').value = '';
        document.getElementById('paper-year').value = '';
        const topic = document.getElementById('paper-topic');
        topic.value = id === 'hybrid' ? id : '';
        topic.dispatchEvent(new Event('change'));
    }
    if (!target) return;
    if (target.matches('details')) {
        target.open = true;
        target.querySelector('summary').focus({ preventScroll: true });
    }
    target.scrollIntoView({ block: 'start' });
}

async function loadSection(name) {
    const container = document.getElementById(name + '-md');
    try {
        container.innerHTML = marked.parse(await getText('contents/' + name + '.md'));
        container.querySelectorAll('table').forEach(table => {
            const wrapper = document.createElement('div');
            wrapper.className = 'table-scroll';
            wrapper.tabIndex = 0;
            wrapper.setAttribute('role', 'region');
            wrapper.setAttribute('aria-label', '实验指标表，可横向滚动');
            table.before(wrapper);
            wrapper.append(table);
        });
    } catch (error) {
        container.replaceChildren();
        const message = document.createElement('p');
        message.textContent = '这部分内容暂时无法加载，请刷新页面重试，或直接查看 ';
        const link = document.createElement('a');
        link.href = 'contents/' + name + '.md';
        link.textContent = 'Markdown 原文';
        message.append(link);
        container.append(message);
        console.error(error);
    }
}

function paperRow(paper) {
    const row = document.createElement('li');
    const title = document.createElement(paper.url ? 'a' : 'span');
    title.lang = 'en';
    title.textContent = paper.title;
    if (paper.url) title.href = paper.url;
    const info = document.createElement('small');
    info.textContent = [paper.year, ...paper.tags].filter(Boolean).join(' · ');
    if (paper.note) {
        const note = document.createElement('a');
        note.textContent = '查看导读';
        note.setAttribute('aria-label', '查看导读 ' + paper.title);
        note.href = paper.note;
        info.append(note);
    }
    row.append(title, info);
    return row;
}

async function loadCatalog() {
    const status = document.getElementById('paper-count');
    const list = document.getElementById('paper-list');
    const search = document.getElementById('paper-search');
    const topic = document.getElementById('paper-topic');
    const year = document.getElementById('paper-year');
    const reset = document.getElementById('paper-reset');
    const pager = document.querySelector('.pager');
    const next = document.getElementById('paper-next');
    const prev = document.getElementById('paper-prev');
    const pageSize = 8;
    let current = 0;
    try {
        const papers = JSON.parse(await getText('contents/papers.json'));
        const years = [...new Set(papers.map(p => p.year).filter(Boolean))].sort((a, b) => b - a);
        years.forEach(y => year.add(new Option(y, y)));
        document.getElementById('paper-total').textContent = papers.length + ' 篇';
        // Match acronyms whether the reader types RF-DETR, RFDETR or RF DETR.
        const normalize = text => text.normalize('NFKC').toLowerCase().replace(/[-–—\s]/g, '');
        const searchable = papers.map(p => normalize([p.title, p.alias, p.collection, ...p.tags].join(' ')));
        function render() {
            const query = normalize(search.value);
            const filtered = papers.filter((paper, i) => {
                const inTopic = topic.value === 'hybrid' ? paper.collection === '混合监督与候选优化'
                    : !topic.value || paper.tags.includes(topic.value);
                return inTopic && (!year.value || year.value === String(paper.year)) && searchable[i].includes(query);
            });
            reset.hidden = !query && !topic.value && !year.value;
            const start = current * pageSize;
            const end = Math.min(start + pageSize, filtered.length);
            const pages = Math.ceil(filtered.length / pageSize);
            status.textContent = filtered.length
                ? `共 ${filtered.length} 篇，正在显示第 ${start + 1}–${end} 篇`
                : '没有匹配的论文，试试其他关键词或筛选条件。';
            list.start = start + 1;
            list.replaceChildren(...filtered.slice(start, end).map(paperRow));
            pager.hidden = pages < 2;
            document.getElementById('paper-page').textContent = `${current + 1} / ${pages}`;
            prev.disabled = current === 0;
            next.disabled = current + 1 >= pages;
        }
        function filter() {
            current = 0;
            render();
        }
        function turnPage(step) {
            current += step;
            render();
            status.tabIndex = -1;
            status.focus({ preventScroll: true });
            status.scrollIntoView({ block: 'start' });
        }
        prev.addEventListener('click', () => turnPage(-1));
        next.addEventListener('click', () => turnPage(1));
        reset.addEventListener('click', () => {
            search.value = topic.value = year.value = '';
            filter();
            search.focus();
        });
        search.addEventListener('input', filter);
        topic.addEventListener('change', filter);
        year.addEventListener('change', filter);
        render();
    } catch (error) {
        status.textContent = '论文清单暂时无法加载，请刷新页面重试。';
        search.disabled = topic.disabled = year.disabled = true;
        console.error(error);
    }
}

function setupNavigation() {
    const menu = document.getElementById('navbarResponsive');
    const links = [...menu.querySelectorAll('.nav-link')];
    const sections = links.map(link => document.querySelector(link.hash));
    const bar = document.getElementById('mainNav');
    function highlight() {
        const bottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
        const top = bar.offsetHeight + 52;
        const active = bottom ? sections.length - 1 : sections.findLastIndex(s => s.getBoundingClientRect().top <= top);
        links.forEach((link, i) => {
            if (i === active) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        });
    }
    const closeMenu = () => {
        if (menu.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(menu).hide();
    };
    bar.addEventListener('click', event => {
        if (event.target.closest('a')) closeMenu();
    });
    bar.addEventListener('keydown', event => {
        if (event.key === 'Escape' && menu.classList.contains('show')) {
            closeMenu();
            bar.querySelector('.navbar-toggler').focus();
        }
    });
    window.addEventListener('scroll', highlight, { passive: true });
    window.addEventListener('resize', highlight);
    // Open the disclosure before scrolling, even for a repeated link to the same hash.
    document.addEventListener('click', event => {
        if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const link = event.target.closest('a[href="#hybrid"], a[href="#paper-catalog"], a[href^="#note-"]');
        if (!link) return;
        event.preventDefault();
        if (link.hash !== location.hash) history.pushState(null, '', link.hash);
        openHashTarget();
    });
    window.addEventListener('hashchange', openHashTarget);
    highlight();
}

window.addEventListener('DOMContentLoaded', async () => {
    // The legacy academic-homepage anchor now points to reading.
    if (location.hash === '#publications') history.replaceState(null, '', '#reading');
    const configPromise = getText('contents/config.yml').then(text => {
        const config = jsyaml.load(text);
        Object.entries(config).forEach(([key, value]) => {
            const target = document.getElementById(key);
            if (target) target.innerHTML = value;
        });
    }).catch(console.error);
    marked.use({ mangle: false, headerIds: false });
    await Promise.all([...sectionNames.map(loadSection), loadCatalog(), configPromise]);
    setupNavigation();
    document.documentElement.dataset.loaded = 'true';
    openHashTarget();
    // Keep formula support without loading the typesetter for plain-text entries.
    if (/\$[^$\n]+\$|\\\(/.test(document.querySelector('main').textContent)) {
        window.MathJax = { tex: { inlineMath: [['$', '$'], ['\\(', '\\)']] } };
        const script = document.createElement('script');
        script.src = 'static/js/tex-svg.js';
        document.head.append(script);
    }
});
