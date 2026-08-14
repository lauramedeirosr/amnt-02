from pathlib import Path
import re

new_nav = '''<nav id="nav" class="dark-nav">
    <div class="wrap">
      <a href="../index.html" class="brand">
        <svg class="compass" viewBox="0 0 100 100" fill="none" stroke="var(--blue)" stroke-width="8"
             stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path class="cmp cmp-n" d="M33 40 L50 24 L67 40"/>
          <path class="cmp cmp-e" d="M60 33 L76 50 L60 67"/>
          <path class="cmp cmp-s" d="M33 60 L50 76 L67 60"/>
          <path class="cmp cmp-w" d="M40 33 L24 50 L40 67"/>
        </svg>
      </a>
      <a href="https://tally.so/r/Gx4j22" target="_blank" rel="noopener" class="ncta" data-en="Get a proposal">Solicitar proposta</a>
      <button class="hbg" id="hbg" aria-label="Menu">
        <span></span><span></span><span></span>
      </button>
    </div>
  </nav>'''

new_footer = '''  <footer>
    <div class="wrap">
      <div class="footer-grid">
        <div class="footer-brand">
          <a href="../index.html" class="brand" style="margin-bottom:14px;display:inline-flex">
            <svg class="compass" viewBox="0 0 100 100" fill="none" stroke="#fff" stroke-width="8"
                 stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path class="cmp cmp-n" d="M33 40 L50 24 L67 40"/>
              <path class="cmp cmp-e" d="M60 33 L76 50 L60 67"/>
              <path class="cmp cmp-s" d="M33 60 L50 76 L67 60"/>
              <path class="cmp cmp-w" d="M40 33 L24 50 L40 67"/>
            </svg>
            <span class="b-text" style="color:#fff">amenity <em>creative</em></span>
          </a>
          <p>Produtora de audiovisual para eventos · São Paulo</p>
        </div>
        <div class="footer-col">
          <h4>Navegação</h4>
          <a href="../index.html#sobre">Sobre nós</a>
          <a href="../index.html#servicos">Serviços</a>
          <a href="portfolio.html" class="porto-hl">Portfólio</a>
          <a href="../index.html#contato">Contato</a>
        </div>
        <div class="footer-col">
          <h4>Contato</h4>
          <a href="https://wa.me/5511920660484?text=Ol%C3%A1%2C%20gostaria%20de%20fazer%20um%20or%C3%A7amento" target="_blank" rel="noopener">(11) 92066-0484</a>
          <a href="mailto:amenitycreative@gmail.com">amenitycreative@gmail.com</a>
          <a href="https://instagram.com/amenity.creative" target="_blank" rel="noopener">@amenity.creative</a>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© 2026 Amenity Creative. Todos os direitos reservados.</span>
        <span class="copy-note">Todo o conteúdo está protegido por direitos autorais. Reprodução proibida sem autorização.</span>
      </div>
    </div>
  </footer>'''

cta_channels = '''      <div class="cta-channels">
        <a href="https://wa.me/5511920660484?text=Ol%C3%A1%2C%20gostaria%20de%20fazer%20um%20or%C3%A7amento" target="_blank" rel="noopener" class="cta-ch">
          <span class="ch-label">Contato</span>
          <span class="ch-val">+55 11 92066-0484</span>
        </a>
        <a href="mailto:amenitycreative@gmail.com" class="cta-ch">
          <span class="ch-label">E-mail</span>
          <span class="ch-val">amenitycreative@gmail.com</span>
        </a>
        <a href="https://instagram.com/amenity.creative" target="_blank" rel="noopener" class="cta-ch">
          <span class="ch-label">Instagram</span>
          <span class="ch-val">@amenity.creative</span>
        </a>
      </div>\n'''

portfolio_contact_section = '''  <section class="cta">
    <div class="wrap">
      <h2>Quer transformar seu evento em imagem?</h2>
      <p>Navegue pelos nossos cases e peça uma proposta personalizada para seu projeto audiovisual.</p>
      <div class="cta-btns">
        <a href="https://tally.so/r/Gx4j22" target="_blank" rel="noopener" class="btn fill">Solicitar proposta <span class="dia dia--w"></span></a>
        <a href="../index.html#contato" class="btn line-w">Contato</a>
      </div>
''' + cta_channels + '''    </div>
  </section>
'''

for path in sorted(Path('pages').glob('*.html')):
    text = path.read_text(encoding='utf-8')
    original = text

    # update nav block
    text = re.sub(r'<nav id="nav" class="dark-nav">.*?</nav>', new_nav, text, flags=re.S)

    # update footer block
    text = re.sub(r'<footer>.*?</footer>', new_footer, text, flags=re.S)

    # update client CTA sections
    if 'class="cl-cta"' in text or 'cl-cta' in text:
        text = text.replace('class="cl-cta"', 'class="cta"')
        text = text.replace('<div style="display:flex;gap:14px;justify-content:center;flex-wrap:wrap">', '<div class="cta-btns">')
        text = text.replace('</div>\n      </div>\n  </section>', cta_channels + '      </div>\n    </div>\n  </section>', 1)

    # special for portfolio page placeholder block
    if path.name == 'portfolio.html':
        placeholder_pattern = re.compile(r'  <div style="background:var\(--ink\);padding:3px 0">.*?<\/div>\n\n  <footer>', re.S)
        text = placeholder_pattern.sub(portfolio_contact_section + '  <footer>', text)

    if text != original:
        path.write_text(text, encoding='utf-8')
        print(f'Updated {path}')
    else:
        print(f'No changes for {path}')
