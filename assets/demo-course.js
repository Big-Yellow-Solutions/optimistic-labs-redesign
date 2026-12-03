/* Sample course page: checkout explainer, free-lesson form, sticky buy bar (mobile). */
(function(){
  "use strict";
  var EMAIL_RE=/^[^\s@]+@[^\s@]+\.[^\s@]+$/, CONFIG=window.OL_CONFIG||{};

  var dlg=document.getElementById('demoCheckout');
  document.querySelectorAll('[data-checkout]').forEach(function(b){
    b.addEventListener('click',function(){ if(dlg&&dlg.showModal) dlg.showModal(); });
  });

  var bar=document.getElementById('csSticky'), buy=document.getElementById('buy');
  if(bar&&buy&&'IntersectionObserver' in window){
    new IntersectionObserver(function(e){ bar.classList.toggle('show',!e[0].isIntersecting); }).observe(buy);
  }

  var form=document.getElementById('smForm'); if(!form) return;
  var nameEl=document.getElementById('sm-name'), emailEl=document.getElementById('sm-email');
  var err=document.getElementById('smError'), btn=document.getElementById('smSubmit');
  function setErr(i,m){ i.setAttribute('aria-invalid','true'); var e=i.parentNode.querySelector('.field-err');
    if(!e){e=document.createElement('span');e.className='field-err';e.setAttribute('role','alert');i.parentNode.appendChild(e);} e.textContent=m; }
  function clr(i){ i.removeAttribute('aria-invalid'); var e=i.parentNode.querySelector('.field-err'); if(e) e.textContent=''; }
  [nameEl,emailEl].forEach(function(el){ el.addEventListener('input',function(){ clr(el); }); });

  form.addEventListener('submit',function(ev){
    ev.preventDefault();
    var name=nameEl.value.trim(), email=emailEl.value.trim(), bad=null;
    if(!name){ setErr(nameEl,'Please add your name.'); bad=bad||nameEl; } else clr(nameEl);
    if(!EMAIL_RE.test(email)){ setErr(emailEl,email?'Enter a valid email address.':'Email is required.'); bad=bad||emailEl; } else clr(emailEl);
    if(bad){ bad.focus(); return; }
    err.classList.remove('show'); btn.disabled=true;
    var label=form.getAttribute('data-course-label');
    var payload={_subject:'Free lesson request · '+label, Name:name, Email:email, Course:label,
      Source:'Sample course page', _interest:'sample-'+form.getAttribute('data-course'), _subscribe:'yes',
      _gotcha:document.getElementById('sm-hp').value};
    function fail(){ btn.disabled=false; err.classList.add('show'); }
    if(!CONFIG.formEndpoint){ fail(); return; }
    fetch(CONFIG.formEndpoint,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(payload)})
      .then(function(r){
        if(!r.ok){ fail(); return; }
        form.style.display='none'; document.getElementById('smHead').style.display='none';
        document.getElementById('smDoneEmail').textContent=email;
        var d=document.getElementById('smDone'); d.classList.add('show'); d.focus();
      }).catch(fail);
  });
})();
