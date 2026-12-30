/* ============================================================
   OPTIMISTIC LABS · shared site behaviour
   CONFIG · booking/link wiring · mobile nav · scroll reveal · forms
   ============================================================ */
(function(){
  "use strict";
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- single source of truth for destinations ---- */
  var CONFIG = {
    faithUrl:     '/faith',
    leaderUrl:    '/become-a-lab-leader',
    aboutUrl:     '/about',
    labsUrl:      '/#labs',
    applicationFormUrl: '/lab-leader-application',
    formEndpoint: 'https://fwzz6n3qfiudxyvdkex5c2ypsa0weaen.lambda-url.us-east-1.on.aws/', // AWS Lambda + SES (stack ol-site-forms, OL account). Emails submissions to hello@optimisticlabs.com.
    contactEmail: 'hello@optimisticlabs.com',
    jayaCalendarUrl: 'https://calendar.app.google/bygEtkEr5RwdEYwd9', // PLACEHOLDER: hello@optimisticlabs.com's calendar. Swap for Jaya's own scheduling link (Growth tier quiz "Talk Through Your Results" button)
    linkedInUrl:  'https://www.linkedin.com/company/optimistic-labs/',
    instagramUrl: 'https://www.instagram.com/optimisticlabs'
  };
  window.OL_CONFIG = CONFIG;
  /* "Connect With Us" CTAs go to the contact form: the homepage's, unless we're
     already on a page (home or About) that has its own local contact form. */
  var thisPage = location.pathname.split('/').pop();
  var onHomeOrAbout = thisPage===''||thisPage==='index.html'||thisPage==='about'||thisPage==='about.html';
  /* Lab pages tag the contact form with their interest (?interest=<key>), which
     preselects the form's dropdown and becomes the Kit tag. */
  var INTEREST_BY_PAGE = {
    'faith':'faith','democracy':'democracy','impact':'impact',
    'israel':'israel',
    'data-ai-lab-82b31ab19bee10':'data',
    'become-a-lab-leader':'lab-leader','lab-leader-application':'lab-leader','lab-leader-quiz':'lab-leader'
  };
  var pageInterest = INTEREST_BY_PAGE[thisPage.replace(/\.html$/,'')];
  var connectHref = onHomeOrAbout ? '#contact' : (pageInterest ? '/?interest='+pageInterest+'#contact' : '/#contact');

  function ready(fn){ if(document.readyState!=='loading') fn(); else document.addEventListener('DOMContentLoaded',fn); }

  ready(function(){
    /* ---- lab leader & team roster (data-driven) ---- */
    function escHtml(s){
      return String(s==null?'':s).replace(/[&<>"']/g,function(c){
        return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
      });
    }
    /* escape, then mark any "Optimistic Labs | <lab>" name as bold purple (body copy only) */
    function escLab(s){
      return escHtml(s).replace(/Optimistic Labs \| (Faith|Democracy|Impact|Israel|Growth|Data &amp; AI)/g,
        '<strong class="lab-name">$&</strong>');
    }

    /* ---- shared footer: single template, every page just has <footer data-site-footer> ---- */
    document.querySelectorAll('[data-site-footer]').forEach(function(root){
      root.innerHTML =
        '<div class="footer-grid">'+
          '<div class="footer-identity">'+
            '<h2 class="footer-headline">Build momentum. <em>Build community.</em></h2>'+
            '<img class="footer-mark" src="/assets/ol-mark-white.svg" alt="Optimistic Labs" />'+
          '</div>'+
          '<div class="footer-groups">'+
            '<div class="footer-group">'+
              '<span class="footer-group-label">Explore</span>'+
              '<a class="footer-explore" href="'+escHtml(CONFIG.labsUrl)+'">Explore the Labs '+
                '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'+
              '</a>'+
              '<a href="'+escHtml(CONFIG.leaderUrl)+'">Become a Lab Leader</a>'+
            '</div>'+
            '<div class="footer-group">'+
              '<span class="footer-group-label">Company</span>'+
              '<a href="'+escHtml(CONFIG.aboutUrl)+'">About</a>'+
              '<a href="'+escHtml(CONFIG.linkedInUrl)+'" target="_blank" rel="noopener">LinkedIn</a>'+
              '<a href="'+escHtml(CONFIG.instagramUrl)+'" target="_blank" rel="noopener">Instagram</a>'+
              '<a class="footer-cta" data-book>Connect With Us '+
                '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'+
              '</a>'+
            '</div>'+
          '</div>'+
        '</div>'+
        '<div class="footer-bottom">'+
          '<span class="footer-copyright">© 2026 Optimistic Labs</span>'+
          '<div class="footer-legal">'+
            '<a href="/privacy">Privacy Policy</a>'+
            '<a href="/terms">Terms of Use</a>'+
            '<span class="footer-loc">Built with <span class="footer-heart">♥</span> from Atlanta, GA and Syracuse, NY</span>'+
          '</div>'+
        '</div>';
    });
    /* ---- The Weekly signup: one form, three looks: <div data-weekly-form="page|section|card" data-weekly-page="..."> ---- */
    document.querySelectorAll('[data-weekly-form]').forEach(function(root,n){
      var look=root.getAttribute('data-weekly-form'), pageName=root.getAttribute('data-weekly-page')||'Weekly page';
      var id='weekly'+n, privacy='<a href="/privacy">Privacy Policy</a>';
      var listTitle='You\'re on the <em class="em-italic">list</em>.';
      var headed='The next issue of The Weekly is headed to <strong data-weekly-sent></strong>.';
      var spam='To keep it out of spam, add <strong>'+CONFIG.contactEmail+'</strong> to your contacts.';
      var intro, done;
      if(look==='section'){
        intro='<div class="weekly-intro"><h3 class="weekly-title">Get The Weekly in your <em class="em-italic">inbox</em></h3>'+
          '<p>A big idea, people worth knowing, opportunities worth a look, and one small thing to try.</p></div>';
        done='<h3 class="weekly-title">'+listTitle+'</h3><p>'+headed+' '+spam+'</p>';
      } else if(look==='card'){
        intro='<div class="weekly-intro"><h2 class="weekly-title">'+
          (pageName==='404'?'Before you go, get The Weekly':'While you wait, get The Weekly')+'</h2>'+
          '<p>A big idea, people worth knowing, opportunities worth a look, and one small thing to try. Once a week.</p></div>';
        done='<h2 class="weekly-title">'+listTitle+'</h2><p>'+headed+' '+spam+'</p>';
      } else {
        intro='<div class="weekly-intro"><h2 class="weekly-title">Get the next issue</h2></div>';
        done='<img class="weekly-star" src="/assets/star.svg" alt="" /><h2 class="weekly-title">'+listTitle+'</h2>'+
          '<p>'+headed+'</p><p>'+spam+'</p><a class="pill pill-primary weekly-btn" href="/#labs">Explore the Labs</a>';
      }
      root.className='weekly weekly--'+look;
      root.innerHTML=
        '<div class="weekly-ask">'+intro+
          '<form class="weekly-form" novalidate>'+
            '<div class="weekly-fields">'+
              '<div class="field"><label for="'+id+'-name">First name <span class="weekly-optional">(optional)</span></label>'+
                '<input id="'+id+'-name" type="text" name="firstName" autocomplete="given-name" /></div>'+
              '<div class="field"><label for="'+id+'-email">Email</label>'+
                '<input id="'+id+'-email" type="email" name="email" autocomplete="email" required /></div>'+
            '</div>'+
            '<div class="hp-field" aria-hidden="true"><label for="'+id+'-hp">Leave this field blank</label><input id="'+id+'-hp" type="text" name="_gotcha" tabindex="-1" autocomplete="off" /></div>'+
            '<div class="weekly-actions">'+
              '<button type="submit" class="pill pill-primary weekly-btn">Subscribe to The Weekly</button>'+
              '<div class="form-error" role="alert"><p>That didn\'t go through. Please try again, or email <a href="mailto:'+CONFIG.contactEmail+'">'+CONFIG.contactEmail+'</a> and we\'ll add you.</p></div>'+
              '<p class="weekly-fine">Free. One issue a week, plus a short note when we launch something new. Unsubscribe anytime. See our '+privacy+'.</p>'+
            '</div>'+
          '</form>'+
        '</div>'+
        '<div class="weekly-done" role="status" tabindex="-1" hidden>'+done+'</div>';

      var form=root.querySelector('form'), ask=root.querySelector('.weekly-ask'), ok=root.querySelector('.weekly-done');
      var email=form.elements.email, btn=form.querySelector('button'), error=form.querySelector('.form-error');
      email.addEventListener('input',function(){ if(email.getAttribute('aria-invalid')) clearErr(email); });
      form.addEventListener('submit',function(e){
        e.preventDefault();
        if(btn.disabled) return;
        var v=email.value.trim();
        if(!EMAIL_RE.test(v)){ setErr(email,v?'Enter a valid email address.':'Email is required.'); email.focus(); return; }
        clearErr(email);
        error.classList.remove('show');
        btn.disabled=true;
        deliver({Name:form.elements.firstName.value.trim(),Email:v,Source:'The Weekly signup · '+pageName,
          _interest:'weekly',_subscribe:'yes',_gotcha:form.elements._gotcha.value},'New subscriber · The Weekly',function(){
          ok.querySelector('[data-weekly-sent]').textContent=v;
          ask.hidden=true; ok.hidden=false; ok.focus();
        },function(){
          btn.disabled=false; error.classList.add('show'); btn.focus();
        });
      });
    });

    document.querySelectorAll('[data-lab-team]').forEach(function(root){
      var cfgEl = root.querySelector('script[data-lab-team-config]');
      if(!cfgEl) return;
      var cfg;
      try { cfg = JSON.parse(cfgEl.textContent); } catch(e){ return; }
      var L = cfg.leader || {};
      var statsHtml = (L.stats||[]).map(function(s){
        return '<div class="leader-stat"><div class="leader-stat-value">'+escHtml(s.value)+'</div>'+
          '<div class="leader-stat-label">'+escHtml(s.label)+'</div></div>';
      }).join('');
      function personCard(p,idx){
        if(!p) return '';
        if(p.wanted){
          var photoStyle = p.photoAspect ? ' style="aspect-ratio:'+escHtml(p.photoAspect)+'"' : '';
          return '<a class="mosaic-card mosaic-card--wanted" data-idx="'+idx+'" style="order:'+idx+'" href="'+escHtml(p.href||CONFIG.applicationFormUrl)+'">'+
            '<div class="mosaic-photo"'+photoStyle+'>'+
              '<span class="chip mosaic-chip">'+escHtml(p.chip||'Wanted')+'</span>'+
              '<span class="mosaic-plus"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" '+
                'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></span>'+
            '</div>'+
            '<div class="mosaic-card-body">'+
              '<span class="roster-name">'+escHtml(p.title||'')+'</span>'+
              '<p class="roster-bio">'+escHtml(p.blurb||'')+'</p>'+
              '<span class="mosaic-card-link">'+escHtml(p.ctaText||'Apply')+' '+
                '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" '+
                'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'+
              '</span>'+
            '</div>'+
          '</a>';
        }
        return '<div class="mosaic-card" data-idx="'+idx+'" style="order:'+idx+'">'+
          '<div class="mosaic-photo"><img src="'+escHtml(p.photo)+'" alt="'+escHtml(p.name)+'" /></div>'+
          '<div class="mosaic-card-body">'+
            '<span class="roster-name">'+escHtml(p.name)+'</span>'+
            '<span class="roster-role">'+escHtml(p.role)+'</span>'+
            '<p class="roster-bio">'+escLab(p.bio)+'</p>'+
          '</div>'+
        '</div>';
      }
      var team = cfg.team || [];
      var pillsHtml = (cfg.pills||[]).map(function(t){ return '<span class="roster-pill">'+escHtml(t)+'</span>'; }).join('');
      var networkBelow = !!cfg.networkBelow;
      var networkHtml =
        '<div class="mosaic-network'+(networkBelow?' mosaic-network--standalone':'')+'" style="order:'+team.length+'">'+
          '<div class="roster-footer-label">'+escHtml(cfg.networkLabel||'+ a network of fractional executives and SMEs')+'</div>'+
          '<div class="roster-pills">'+pillsHtml+'</div></div>';
      /* Roster is authored in row-major order (top-left, top-right, next row
         left, next row right, ...); alternating index splits it back into the
         two stacked columns. By default the network card tucks in at the
         bottom of the right-hand column; cfg.networkBelow instead drops it to
         its own full-width row under both columns. */
      var col0Html = '', col1Html = '';
      team.forEach(function(p,i){
        if(i % 2 === 0) col0Html += personCard(p,i); else col1Html += personCard(p,i);
      });
      if(!networkBelow) col1Html += networkHtml;
      root.innerHTML =
        '<div class="leader-grid">'+
          '<div class="leader-col">'+
            '<span class="eyebrow"><img class="star" src="/assets/star.svg" alt="" />'+escHtml(cfg.leaderKicker||'The Lab Leader')+'</span>'+
            '<div class="leader-photo-lg"><img src="'+escHtml(L.photo)+'" alt="'+escHtml(L.name)+'" /></div>'+
            '<h3 class="leader-name">'+escHtml(L.name)+'</h3>'+
            '<div class="leader-role">'+escHtml(L.role)+'</div>'+
            '<p class="leader-bio">'+escLab(L.bio)+'</p>'+
            '<div class="leader-stats">'+statsHtml+'</div>'+
            '<a class="pill pill-outline leader-cta" data-book>'+escHtml(L.ctaText||'Connect With Us')+
              '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" '+
              'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'+
            '</a>'+
          '</div>'+
          '<div class="roster-col">'+
            '<p class="roster-lead">'+escLab(cfg.rosterLead||'')+'</p>'+
            '<div class="mosaic-grid">'+
              '<div class="mosaic-col">'+col0Html+'</div>'+
              '<div class="mosaic-col">'+col1Html+'</div>'+
            '</div>'+
            (networkBelow?networkHtml:'')+
          '</div>'+
        '</div>';
    });

    /* ---- what-you-get card grid (data-driven) ---- */
    document.querySelectorAll('[data-wyg]').forEach(function(root){
      var cfgEl = root.querySelector('script[data-wyg-config]');
      if(!cfgEl) return;
      var cfg;
      try { cfg = JSON.parse(cfgEl.textContent); } catch(e){ return; }
      var cardsHtml = (cfg.items||[]).map(function(it){
        return '<div class="wyg-card">'+
          '<img class="wyg-icon" src="'+escHtml(it.icon)+'" alt="" />'+
          '<h3>'+escHtml(it.title)+'</h3>'+
          '<p>'+escHtml(it.body)+'</p>'+
        '</div>';
      }).join('');
      root.innerHTML =
        '<div class="wyg-header">'+
          '<div><span class="eyebrow"><img class="star" src="/assets/star.svg" alt="" />'+escHtml(cfg.kicker||'What you get')+'</span>'+
          '<h2 class="h-sec" style="letter-spacing:-0.035em;line-height:1.02;margin:0">'+escHtml(cfg.heading||'')+'</h2></div>'+
          '<p style="margin:0;font-size:17px;line-height:1.6;color:var(--ink-soft)">'+escHtml(cfg.intro||'')+'</p>'+
        '</div>'+
        '<div class="wyg-grid">'+cardsHtml+'</div>';
    });

    /* ---- lab leaders recruiting grid (data-driven) ---- */
    document.querySelectorAll('[data-lab-leaders]').forEach(function(root){
      var cfgEl = root.querySelector('script[data-lab-leaders-config]');
      var grid = root.querySelector('[data-lab-leaders-grid]');
      if(!cfgEl || !grid) return;
      var cfg;
      try { cfg = JSON.parse(cfgEl.textContent); } catch(e){ return; }
      var arrow = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" '+
        'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
      var labsHtml = (cfg.labs||[]).map(function(lab){
        return '<a class="ll-card" href="'+escHtml(lab.applyUrl||CONFIG.applicationFormUrl)+'">'+
          '<div class="ll-card-img"><img src="'+escHtml(lab.imageUrl)+'" alt="'+escHtml(lab.title)+'" /></div>'+
          '<div class="ll-card-body">'+
            '<div class="ll-card-title">'+escHtml(lab.title)+'</div>'+
            '<span class="ll-card-link">Apply to lead this lab '+arrow+'</span>'+
          '</div>'+
        '</a>';
      }).join('');
      var ctaHtml =
        '<a class="ll-card ll-card--cta" href="'+escHtml(CONFIG.applicationFormUrl)+'">'+
          '<div class="ll-card-badge"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" '+
            'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></div>'+
          '<div class="ll-card-body">'+
            '<div class="ll-card-title">Design your own lab</div>'+
            '<span class="ll-card-link">Apply to lead this lab '+arrow+'</span>'+
          '</div>'+
        '</a>';
      grid.innerHTML = labsHtml + ctaHtml;
    });

    /* ---- problem picker: choose a challenge, read the root cause / approach / outcomes (data-driven) ---- */
    document.querySelectorAll('[data-problem-picker]').forEach(function(root){
      var cfgEl = root.querySelector('script[data-problem-picker-config]');
      if(!cfgEl) return;
      var cfg;
      try { cfg = JSON.parse(cfgEl.textContent); } catch(e){ return; }
      var items = cfg.problems || [];
      if(!items.length) return;
      var active = 0;
      var bullet = '<svg width="18" height="18" viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="10" fill="none" stroke="#B0A6FA" stroke-width="1.5"></circle><circle cx="11" cy="11" r="4.5" fill="#3D2FD4"></circle></svg>';
      root.innerHTML =
        '<div class="pp">'+
          '<div class="pp-list" role="group" aria-label="Pick the challenge that sounds most like yours">'+
            items.map(function(p,i){
              return '<button class="pp-pick" type="button" data-idx="'+i+'" aria-pressed="'+(i===0?'true':'false')+'">'+
                '<span class="pp-num" aria-hidden="true">'+String(i+1).padStart(2,'0')+'</span>'+
                '<span>\u201c'+escHtml(p.quote)+'\u201d</span></button>';
            }).join('')+
          '</div>'+
          '<div class="pp-panel" aria-live="polite"></div>'+
        '</div>';
      var picks = Array.prototype.slice.call(root.querySelectorAll('.pp-pick'));
      var panel = root.querySelector('.pp-panel');
      function renderPanel(animate){
        var p = items[active];
        panel.innerHTML =
          '<div class="pp-block pp-block--cause"><p class="pp-label">What\u2019s really going on</p><p>'+escHtml(p.problem)+'</p></div>'+
          '<div class="pp-block pp-block--approach"><p class="pp-label">How we\u2019d approach it</p><p>'+escHtml(p.approach)+'</p></div>'+
          '<div class="pp-block"><p class="pp-label">What changes</p>'+
            '<ul class="pp-outcomes">'+(p.outcomes||[]).map(function(o){ return '<li>'+bullet+'<span>'+escHtml(o)+'</span></li>'; }).join('')+'</ul>'+
            '<div class="pp-foot"><p>Where most clients start: <strong>'+escHtml(p.tier)+'</strong></p>'+
              '<a class="pp-link" href="'+escHtml(cfg.tierHref||'#tiers')+'">See the tiers '+
              '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></div>'+
          '</div>';
        panel.classList.remove('is-in');
        if(animate){ void panel.offsetWidth; panel.classList.add('is-in'); }
      }
      picks.forEach(function(btn,i){
        btn.addEventListener('click', function(){
          if(i===active) return;
          active = i;
          picks.forEach(function(b,k){ b.setAttribute('aria-pressed', k===i?'true':'false'); });
          renderPanel(true);
        });
      });
      renderPanel(false);
    });

    /* ---- service-area audience switcher (data-driven) ---- */
    document.querySelectorAll('[data-svc-switch]').forEach(function(root){
      var cfgEl = root.querySelector('script[data-svc-switch-config]');
      if(!cfgEl) return;
      var cfg;
      try { cfg = JSON.parse(cfgEl.textContent); } catch(e){ return; }
      var audiences = cfg.audiences || [];
      if(!audiences.length) return;
      var active = 0;

      root.innerHTML =
        '<div class="svc-switch-panel">'+
          '<div class="svc-tabs" role="tablist">'+
            audiences.map(function(a,i){
              return '<button class="svc-tab" type="button" role="tab" id="svc-tab-'+i+'" aria-controls="svc-panel-cards" '+
                'aria-selected="'+(i===0?'true':'false')+'" tabindex="'+(i===0?'0':'-1')+'" data-idx="'+i+'">'+
                '<span>'+escHtml(a.label)+'</span><span class="svc-tab-count">'+(a.offerings||[]).length+'</span>'+
              '</button>';
            }).join('')+
          '</div>'+
        '</div>'+
        '<p class="svc-blurb" id="svc-blurb" aria-live="polite"></p>'+
        '<p class="svc-note svc-note--top" id="svc-note-top"></p>'+
        '<div class="svc svc--4" id="svc-panel-cards" role="tabpanel"></div>'+
        '<p class="svc-note" id="svc-note"></p>';

      var tabs = Array.prototype.slice.call(root.querySelectorAll('.svc-tab'));
      var blurb = root.querySelector('#svc-blurb');
      var cardsWrap = root.querySelector('#svc-panel-cards');
      var noteEl = root.querySelector('#svc-note');
      var noteTopEl = root.querySelector('#svc-note-top');

      function blurbHtml(a){
        return (a.blurbLead?'<strong>'+escHtml(a.blurbLead)+'</strong> ':'')+escHtml(a.blurb||'');
      }
      function renderCards(i, animate){
        noteTopEl.textContent = audiences[i].noteTop || '';
        noteTopEl.style.display = audiences[i].noteTop ? '' : 'none';
        noteEl.textContent = audiences[i].note || '';
        noteEl.style.display = audiences[i].note ? '' : 'none';
        var items = audiences[i].offerings || [];
        cardsWrap.innerHTML = items.map(function(o,idx){
          return '<article class="svc-card svc-card--anim">'+
            '<div class="svc-card-head"><span class="svc-index">'+String(idx+1).padStart(2,'0')+'</span><h3>'+escHtml(o.title)+'</h3></div>'+
            '<div class="svc-card-body"><p>'+escHtml(o.desc)+'</p>'+
              ((o.tags&&o.tags.length)?'<ul class="svc-tags">'+o.tags.map(function(t){ return '<li>'+escHtml(t)+'</li>'; }).join('')+'</ul>':'')+
            '</div>'+
          '</article>';
        }).join('');
        var cards = cardsWrap.querySelectorAll('.svc-card--anim');
        cards.forEach(function(card,idx){
          var delay = (animate?0.05+idx*0.07:0).toFixed(2);
          card.style.transitionDelay = delay+'s';
        });
        if(reduceMotion){ cards.forEach(function(c){ c.classList.add('is-shown'); }); return; }
        requestAnimationFrame(function(){
          requestAnimationFrame(function(){
            cards.forEach(function(c){ c.classList.add('is-shown'); });
          });
        });
      }

      function select(i){
        if(i===active) return;
        active = i;
        tabs.forEach(function(t,idx){
          var isActive = idx===i;
          t.setAttribute('aria-selected', isActive?'true':'false');
          t.tabIndex = isActive?0:-1;
        });
        blurb.style.opacity = '0';
        setTimeout(function(){
          blurb.innerHTML = blurbHtml(audiences[i]);
          blurb.style.opacity = '1';
        }, reduceMotion?0:180);
        renderCards(i, true);
      }

      tabs.forEach(function(tab,i){
        tab.addEventListener('click', function(){ select(i); });
      });
      root.querySelector('.svc-tabs').addEventListener('keydown', function(e){
        var i;
        if(e.key==='ArrowRight'||e.key==='ArrowDown'){ i=(active+1)%tabs.length; }
        else if(e.key==='ArrowLeft'||e.key==='ArrowUp'){ i=(active-1+tabs.length)%tabs.length; }
        else return;
        e.preventDefault();
        tabs[i].focus();
        select(i);
      });

      blurb.innerHTML = blurbHtml(audiences[0]);
      renderCards(0, false);
    });

    /* ---- wire destinations ---- */
    document.querySelectorAll('[data-book]').forEach(function(el){
      el.setAttribute('href', connectHref);
    });
    document.querySelectorAll('[data-href="faith"]').forEach(function(el){ el.setAttribute('href', CONFIG.faithUrl); });
    document.querySelectorAll('[data-href="leader"]').forEach(function(el){ el.setAttribute('href', CONFIG.leaderUrl); });
    document.querySelectorAll('[data-href="application"]').forEach(function(el){ el.setAttribute('href', CONFIG.applicationFormUrl); });
    document.querySelectorAll('[data-href="linkedin"]').forEach(function(el){
      el.setAttribute('href', CONFIG.linkedInUrl); el.setAttribute('target','_blank'); el.setAttribute('rel','noopener');
    });

    /* ---- keep #contact aligned with the viewport when it's the scroll target ----
       The newsletter section above it (id="latest") embeds async Supascribe widgets
       that start empty and grow once their script loads, which can shove #contact
       down the page after the initial anchor jump already landed (worst on mobile,
       where that load lags behind the tap). Re-snap to #contact while its section
       is still settling, but stop the moment the visitor takes the wheel back. */
    var newsBand = document.querySelector('.news-band');
    if(newsBand && 'MutationObserver' in window){
      var watchingContact = false, watchUntil = 0;
      function snapToContact(){
        var target = document.getElementById('contact');
        if(!target) return;
        var navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 68;
        window.scrollTo({ top: Math.max(target.getBoundingClientRect().top + window.pageYOffset - (navH + 16), 0) });
      }
      function checkContactHash(){
        if(location.hash === '#contact'){ watchingContact = true; watchUntil = Date.now() + 6000; snapToContact(); }
      }
      window.addEventListener('hashchange', checkContactHash);
      checkContactHash();
      ['wheel','touchmove','keydown'].forEach(function(evt){
        window.addEventListener(evt, function(){ watchingContact = false; }, { passive:true });
      });
      new MutationObserver(function(){
        if(watchingContact && Date.now() < watchUntil) snapToContact();
      }).observe(newsBand, { childList:true, subtree:true });
    }

    /* ---- mobile nav ---- */
    var burger=document.getElementById('burger'), sheet=document.getElementById('sheet'), sheetX=document.getElementById('sheetX');
    function closeSheetAccordions(){
      if(!sheet) return;
      sheet.querySelectorAll('[data-sheet-dd]').forEach(function(dd){
        dd.classList.remove('open');
        var t=dd.querySelector('.sheet-dd-trigger'); if(t) t.setAttribute('aria-expanded','false');
      });
    }
    function closeSheet(){
      if(!sheet) return;
      sheet.classList.remove('open'); sheet.setAttribute('aria-hidden','true');
      if(burger){burger.setAttribute('aria-expanded','false');burger.focus();}
      closeSheetAccordions();
    }
    if(burger&&sheet){
      burger.addEventListener('click',function(){
        var open=sheet.classList.toggle('open'); sheet.setAttribute('aria-hidden',!open); burger.setAttribute('aria-expanded',open);
        if(open){ var f=sheet.querySelector('.sheet-dd-trigger,a'); if(f) f.focus(); }
      });
      if(sheetX) sheetX.addEventListener('click',closeSheet);
      sheet.querySelectorAll('a').forEach(function(a){ a.addEventListener('click',closeSheet); });
      sheet.querySelectorAll('[data-sheet-dd]').forEach(function(dd){
        var trigger=dd.querySelector('.sheet-dd-trigger');
        if(!trigger) return;
        trigger.addEventListener('click',function(){
          var open=!dd.classList.contains('open');
          dd.classList.toggle('open',open);
          trigger.setAttribute('aria-expanded',open?'true':'false');
        });
      });
      document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&sheet.classList.contains('open')) closeSheet(); });
    }

    /* ---- labs nav dropdown ---- */
    document.querySelectorAll('[data-dd]').forEach(function(dd){
      var trigger=dd.querySelector('.nav-dd-trigger'), panel=dd.querySelector('.nav-dd-panel');
      if(!trigger||!panel) return;
      var closeTimer=null, hoverOpened=false;
      function setOpen(open){ dd.classList.toggle('open',open); trigger.setAttribute('aria-expanded',open?'true':'false'); }
      function cancelClose(){ if(closeTimer){ clearTimeout(closeTimer); closeTimer=null; } }
      dd.addEventListener('mouseenter',function(){ cancelClose(); hoverOpened=true; setOpen(true); });
      dd.addEventListener('mouseleave',function(){ cancelClose(); hoverOpened=false; closeTimer=setTimeout(function(){ setOpen(false); },160); });
      trigger.addEventListener('click',function(){
        if(dd.classList.contains('open')&&hoverOpened){ hoverOpened=false; return; } /* hover already opened it; don't toggle shut */
        setOpen(!dd.classList.contains('open'));
      });
      dd.addEventListener('focusout',function(e){ if(!dd.contains(e.relatedTarget)) setOpen(false); });
      document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&dd.classList.contains('open')){ setOpen(false); trigger.focus(); } });
      document.addEventListener('click',function(e){ if(!dd.contains(e.target)&&dd.classList.contains('open')) setOpen(false); });
      panel.querySelectorAll('a').forEach(function(a){ a.addEventListener('click',function(){ setOpen(false); }); });
    });

    /* ---- scroll reveal ---- */
    if('IntersectionObserver' in window){
      var io=new IntersectionObserver(function(es){
        es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('visible'); io.unobserve(e.target); } });
      },{threshold:.12,rootMargin:'0px 0px -8% 0px'});
      document.querySelectorAll('.reveal').forEach(function(el){ io.observe(el); });
    } else {
      document.querySelectorAll('.reveal').forEach(function(el){ el.classList.add('visible'); });
    }

    /* ---- testimonials: auto-advancing, data-driven banner ----
       <section class="testimonials"><div data-testimonials>
         <script type="application/json" data-testimonials-config>{"eyebrow":"…","items":[{"quote":["para","para"],"name":"…","role":"…"}]}</script>
       </div></section>
       One item renders static (no controls); two or more auto-advance. Pauses on hover,
       focus, and when off-screen or the tab is hidden; never autoplays under reduced motion. */
    document.querySelectorAll('[data-testimonials]').forEach(function(root){
      var cfgEl=root.querySelector('script[data-testimonials-config]');
      if(!cfgEl) return;
      var cfg; try{ cfg=JSON.parse(cfgEl.textContent); }catch(e){ return; }
      var items=(cfg.items||[]).filter(function(t){ return t&&t.quote; });
      if(!items.length) return;
      var section=root.closest('.testimonials')||root;
      var single=items.length===1;
      if(single) section.setAttribute('data-single','');
      var STAR='<svg class="star" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0c.6 6.6 4.8 11.4 12 12-7.2.6-11.4 5.4-12 12-.6-6.6-4.8-11.4-12-12C7.2 11.4 11.4 6.6 12 0z"/></svg>';
      var CHEV={prev:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3L5 8l5 5"/></svg>',
                next:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3l5 5-5 5"/></svg>'};
      function paras(q){ return (Array.isArray(q)?q:String(q).split(/\n\s*\n/)).map(function(p){ return '<p>'+escHtml(p)+'</p>'; }).join(''); }
      function words(t){ return (Array.isArray(t.quote)?t.quote.join(' '):String(t.quote)).split(/\s+/).length; }
      var slides=items.map(function(t,i){
        return '<figure class="t-slide" role="group" aria-roledescription="slide" aria-label="'+(i+1)+' of '+items.length+'">'+
          '<span class="t-mark" aria-hidden="true">&ldquo;</span>'+
          '<blockquote class="t-quote">'+paras(t.quote)+'</blockquote>'+
          '<figcaption class="t-cite"><span class="t-name">'+escHtml(t.name||'')+'</span>'+(t.role?'<span class="t-role">'+escHtml(t.role)+'</span>':'')+'</figcaption></figure>';
      }).join('');
      root.innerHTML='<div class="t-wrap" role="region" aria-roledescription="carousel" aria-label="Testimonials">'+
        (cfg.eyebrow?'<span class="eyebrow t-eyebrow">'+STAR+escHtml(cfg.eyebrow)+'</span>':'')+
        '<div class="t-viewport"><div class="t-track">'+slides+'</div></div>'+
        '<div class="t-controls"><button type="button" class="t-btn" data-t-prev aria-label="Previous testimonial">'+CHEV.prev+'</button>'+
        '<div class="t-dots"></div>'+
        '<button type="button" class="t-btn" data-t-next aria-label="Next testimonial">'+CHEV.next+'</button></div></div>';
      if(single) return;
      var track=root.querySelector('.t-track'), slideEls=[].slice.call(root.querySelectorAll('.t-slide')), dotsEl=root.querySelector('.t-dots'),
          cur=0, timer=null, hovering=false, focused=false, visible=true;
      var dots=items.map(function(_,i){
        var b=document.createElement('button'); b.type='button'; b.className='t-dot'; b.setAttribute('aria-label','Show testimonial '+(i+1));
        b.addEventListener('click',function(){ go(i); }); dotsEl.appendChild(b); return b;
      });
      function go(i){
        cur=(i+items.length)%items.length;
        track.style.transform='translateX(-'+(cur*100)+'%)';
        slideEls.forEach(function(s,k){ if(k===cur) s.removeAttribute('inert'); else s.setAttribute('inert',''); s.setAttribute('aria-hidden',k===cur?'false':'true'); });
        dots.forEach(function(d,k){ if(k===cur) d.setAttribute('aria-current','true'); else d.removeAttribute('aria-current'); });
        schedule();
      }
      /* dwell scales with quote length (~4 words/sec, min 8s) so long quotes are readable */
      function dwell(){ return Math.max(8000, words(items[cur])*250); }
      function schedule(){
        clearTimeout(timer);
        if(reduceMotion||hovering||focused||!visible||document.hidden) return;
        timer=setTimeout(function(){ go(cur+1); },dwell());
      }
      root.querySelector('[data-t-prev]').addEventListener('click',function(){ go(cur-1); });
      root.querySelector('[data-t-next]').addEventListener('click',function(){ go(cur+1); });
      root.addEventListener('mouseenter',function(){ hovering=true; schedule(); });
      root.addEventListener('mouseleave',function(){ hovering=false; schedule(); });
      root.addEventListener('focusin',function(e){ focused=!!(e.target.matches&&e.target.matches(':focus-visible')); schedule(); }); /* keyboard focus only; a mouse click must not pause autoplay */
      root.addEventListener('focusout',function(){ focused=false; schedule(); });
      document.addEventListener('visibilitychange',schedule);
      if('IntersectionObserver' in window){
        new IntersectionObserver(function(es){ visible=es[0].isIntersecting; schedule(); },{threshold:.3}).observe(root);
      }
      go(0);
    });

    /* ---- carousels ---- */
    document.querySelectorAll('[data-carousel]').forEach(function(car){
      var track=car.querySelector('.carousel-track'),
          prev=car.querySelector('.car-btn.prev'), next=car.querySelector('.car-btn.next');
      if(!track||!prev||!next) return;
      function step(){
        var item=track.firstElementChild;
        var gap=parseFloat(getComputedStyle(track).columnGap)||24;
        return item?item.getBoundingClientRect().width+gap:track.clientWidth*.8;
      }
      function update(){
        var overflow=track.scrollWidth>track.clientWidth+4;
        prev.style.display=next.style.display=overflow?'':'none';
        prev.disabled=track.scrollLeft<=8;
        next.disabled=track.scrollLeft>=track.scrollWidth-track.clientWidth-8;
      }
      prev.addEventListener('click',function(){ track.scrollBy({left:-step(),behavior:reduceMotion?'auto':'smooth'}); });
      next.addEventListener('click',function(){ track.scrollBy({left:step(),behavior:reduceMotion?'auto':'smooth'}); });
      track.addEventListener('scroll',update,{passive:true});
      window.addEventListener('resize',update);
      update();
    });

    /* ---- coverflow carousel (lab cards) ---- */
    document.querySelectorAll('[data-coverflow]').forEach(function(root){
      var stage=root.querySelector('.coverflow-stage'),
          viewport=root.querySelector('.coverflow-viewport'),
          track=root.querySelector('.carousel-track'),
          prevBtn=root.querySelector('.car-btn.prev'),
          nextBtn=root.querySelector('.car-btn.next'),
          dotsWrap=root.querySelector('.coverflow-dots');
      if(!stage||!viewport||!track) return;

      var originals=Array.prototype.slice.call(track.children);
      var n=originals.length;
      if(!n) return;

      track.innerHTML='';
      var cards=[];
      for(var copy=0;copy<3;copy++){
        originals.forEach(function(orig,i){
          var clone=orig.cloneNode(true);
          clone.setAttribute('data-real-index',i);
          track.appendChild(clone);
          cards.push(clone);
        });
      }

      var index=n; /* start in the middle copy */
      var animating=false;
      var settleTimer=null;
      var autoplayTimer=null;
      var TRANSITION_MS=640;

      var autoplayEnabled=root.getAttribute('data-autoplay')!=='false';
      var intervalMs=parseInt(root.getAttribute('data-interval'),10)||4000;
      var pauseOnHover=root.getAttribute('data-pause-hover')!=='false';
      var wideFocus=root.getAttribute('data-wide-focus')==='true';

      function cardWidth(){ return cards[0]?cards[0].offsetWidth:0; }
      function gap(){ return parseFloat(getComputedStyle(track).columnGap)||24; }
      function isFocal(dist){ return wideFocus?dist<=1:dist===0; }

      function applyTransforms(){
        var w=cardWidth(),g=gap(),step=w+g;
        var translate=viewport.clientWidth/2-(index*step+w/2);
        track.style.transform='translateX('+translate+'px)';
        cards.forEach(function(card,i){
          var dist=Math.abs(i-index), focal=isFocal(dist), scale, opacity;
          if(focal){ scale=1; opacity=1; }
          else if(dist===(wideFocus?2:1)){ scale=.84; opacity=.6; }
          else { scale=.7; opacity=.22; }
          card.style.transform='translateY('+(dist===0?-10:0)+'px) scale('+scale+')';
          card.style.opacity=opacity;
          card.classList.toggle('is-focal',focal);
          card.setAttribute('aria-hidden',focal?'false':'true');
          card.toggleAttribute('inert',!focal);
        });
        updateDots();
      }

      function snapInstant(){
        track.style.transition='none';
        cards.forEach(function(c){ c.style.transition='none'; });
        applyTransforms();
        track.offsetHeight; /* force reflow before restoring transitions */
        track.style.transition='';
        cards.forEach(function(c){ c.style.transition=''; });
      }

      function settle(){
        var mod=((index%n)+n)%n, middle=n+mod;
        if(index!==middle){ index=middle; snapInstant(); }
        animating=false;
      }

      function scheduleSettle(){
        clearTimeout(settleTimer);
        settleTimer=setTimeout(settle,TRANSITION_MS);
      }

      function move(delta){
        if(animating) return;
        animating=true;
        index+=delta;
        applyTransforms();
        scheduleSettle();
      }

      function jumpTo(realIndex){
        if(animating) return;
        var candidates=[realIndex,realIndex+n,realIndex+2*n], best=candidates[0], bestDist=Math.abs(best-index);
        candidates.forEach(function(c){ var d=Math.abs(c-index); if(d<bestDist){ best=c; bestDist=d; } });
        animating=true;
        index=best;
        applyTransforms();
        scheduleSettle();
      }

      function updateDots(){
        if(!dotsWrap) return;
        var mod=((index%n)+n)%n;
        Array.prototype.forEach.call(dotsWrap.children,function(b,i){ b.classList.toggle('active',i===mod); });
      }

      function buildDots(){
        if(!dotsWrap) return;
        for(var i=0;i<n;i++){
          var b=document.createElement('button');
          b.type='button';
          b.setAttribute('aria-label','Go to lab '+(i+1));
          b.addEventListener('click',(function(realIdx){ return function(){ jumpTo(realIdx); restartAutoplay(); }; })(i));
          dotsWrap.appendChild(b);
        }
      }

      function startAutoplay(){
        if(!autoplayEnabled||n<2) return;
        clearInterval(autoplayTimer);
        autoplayTimer=setInterval(function(){ move(1); },intervalMs);
      }
      function stopAutoplay(){ clearInterval(autoplayTimer); }
      function restartAutoplay(){ stopAutoplay(); startAutoplay(); }

      cards.forEach(function(card){
        card.addEventListener('click',function(e){
          var dist=Math.abs(cards.indexOf(card)-index);
          if(isFocal(dist)) return;
          e.preventDefault();
          jumpTo(parseInt(card.getAttribute('data-real-index'),10));
          restartAutoplay();
        });
      });

      if(prevBtn) prevBtn.addEventListener('click',function(){ move(-1); restartAutoplay(); });
      if(nextBtn) nextBtn.addEventListener('click',function(){ move(1); restartAutoplay(); });

      if(pauseOnHover){
        root.addEventListener('mouseenter',stopAutoplay);
        root.addEventListener('mouseleave',startAutoplay);
      }

      var resizeTimer;
      window.addEventListener('resize',function(){
        clearTimeout(resizeTimer);
        resizeTimer=setTimeout(snapInstant,100);
      });

      buildDots();
      snapInstant();
      startAutoplay();
    });

    /* ---- forms (The Weekly + contact): validate + mailto/endpoint submit ---- */
    var EMAIL_RE=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    function setErr(input,msg){
      input.setAttribute('aria-invalid','true');
      var err=input.parentNode.querySelector('.field-err');
      if(!err){ err=document.createElement('span'); err.className='field-err'; err.setAttribute('role','alert'); input.parentNode.appendChild(err); }
      err.textContent=msg;
    }
    function clearErr(input){ input.removeAttribute('aria-invalid'); var e=input.parentNode.querySelector('.field-err'); if(e) e.textContent=''; }
    function flashBtn(btn){ if(!btn) return; btn.disabled=true; setTimeout(function(){btn.disabled=false;},900); }
    function mailtoHref(payload,subject){
      var lines=[]; for(var k in payload){ if(payload[k]&&k.charAt(0)!=='_') lines.push(k+': '+payload[k]); }
      return 'mailto:'+CONFIG.contactEmail+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(lines.join('\n'));
    }
    function deliver(payload,subject,onSuccess,onError){
      if(CONFIG.formEndpoint){
        fetch(CONFIG.formEndpoint,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(Object.assign({_subject:subject},payload))})
          .then(function(res){ if(res.ok) onSuccess(); else onError(); })
          .catch(function(){ onError(); });
      } else {
        window.location.href=mailtoHref(payload,subject);
        onSuccess();
      }
    }

    var contactForm=document.getElementById('contactForm');
    if(contactForm){
      var formError=document.getElementById('formError'), formErrorCta=document.getElementById('formErrorCta');
      var cf={name:document.getElementById('cf-name'),email:document.getElementById('cf-email'),message:document.getElementById('cf-message')};
      var cfInterest=document.getElementById('cf-interest'), cfSubscribe=document.getElementById('cf-subscribe');
      if(cfInterest){
        /* Data & AI is unlisted until launch, so its option only appears when arriving from that page */
        if(/[?&]interest=data(&|$)/i.test(location.search)) cfInterest.add(new Option('Optimistic Labs | Data & AI','data'));
        var wanted=(new URLSearchParams(location.search).get('interest')||'').toLowerCase();
        for(var oi=0;oi<cfInterest.options.length;oi++){ if(cfInterest.options[oi].value===wanted){ cfInterest.value=wanted; break; } }
      }
      Object.keys(cf).forEach(function(k){ if(cf[k]) cf[k].addEventListener('input',function(){ if(cf[k].getAttribute('aria-invalid')) clearErr(cf[k]); }); });
      contactForm.addEventListener('submit',function(e){
        e.preventDefault();
        var firstBad=null;
        function check(input,ok,msg){ if(!input) return; if(!ok){ setErr(input,msg); if(!firstBad)firstBad=input; } else clearErr(input); }
        check(cf.name, cf.name.value.trim().length>0, 'Please add your name.');
        check(cf.email, EMAIL_RE.test((cf.email.value||'').trim()), cf.email.value.trim()?'Enter a valid email address.':'Email is required.');
        check(cf.message, cf.message.value.trim().length>0, 'Tell us a little about what you’re building.');
        if(firstBad){ firstBad.focus(); return; }
        flashBtn(contactForm.querySelector('button[type=submit]'));
        if(formError) formError.classList.remove('show');
        var interestKey=cfInterest?cfInterest.value:'general';
        var interestLabel=cfInterest?cfInterest.options[cfInterest.selectedIndex].text:'General inquiry';
        var subscribed=!!(cfSubscribe&&cfSubscribe.checked);
        var subject='New inquiry · '+interestLabel;
        var hp=document.getElementById('cf-hp');
        var payload={Name:cf.name.value.trim(),Email:cf.email.value.trim(),Interest:interestLabel,MailingList:subscribed?'Yes (opted in)':'No',_interest:interestKey,_subscribe:subscribed?'yes':'no',Message:cf.message.value.trim()};
        if(hp) payload._gotcha=hp.value;
        deliver(payload,subject,function(){
          window.location.href='/thank-you';
        },function(){
          if(formErrorCta) formErrorCta.setAttribute('href',mailtoHref(payload,subject));
          if(formError) formError.classList.add('show');
        });
      });
    }
  });
})();
