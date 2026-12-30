"""Stage the six classic wedding forms from the original pwp-invite.zip, without deploying."""
import argparse
from pathlib import Path
from zipfile import ZipFile


def update_invitation(html):
    changes = [
        ('html:not(.sealed):not(:has(.reply-section :focus)){scroll-snap-type:y mandatory}', 'html:not(.sealed,.reply-visible):not(:has(.reply-section :focus)){scroll-snap-type:y mandatory}'),
        ("reply.addEventListener('submit',async e=>{", """// Keep scroll snapping off through the tap that blurs an RSVP field on iOS.
if ('IntersectionObserver' in window) {
 new IntersectionObserver(([entry])=>{
   document.documentElement.classList.toggle('reply-visible',entry.isIntersecting);
 }).observe(document.getElementById('shared-reply'));
}
reply.elements.phone.addEventListener('invalid',e=>{
 if(!reply.elements.name.validity.valid)return;
 e.preventDefault();
 document.querySelector('#reply-status').textContent=document.documentElement.lang==='hi'?'कृपया सही फ़ोन नंबर लिखें।':'Please enter a valid phone number.';
 reply.elements.phone.focus();
});
reply.addEventListener('submit',async e=>{"""),
        ("event.querySelector('time').firstChild.nodeValue = '5:00 ';",
         """const time = event.querySelector('time');
 time.dataset.en = '5:00 pm onwards'; time.dataset.hi = 'शाम 5:00 बजे से';
 time.textContent = time.dataset.en;"""),
        ('placeholder="For pickup &amp; updates" data-placeholder-hi="पिकअप और जानकारी के लिए"', 'required'),
        (' if(!window.WEDDING_RSVP_URL){status.textContent=', ''' const phone=reply.elements.phone.value.trim();
 if(!/^[0-9+(). -]{1,25}$/.test(phone)||!/[0-9]/.test(phone)){
   status.textContent=hi?'कृपया सही फ़ोन नंबर लिखें।':'Please enter a valid phone number.';
   reply.elements.phone.focus();return
 }
 if(!window.WEDDING_RSVP_URL){status.textContent='''),
        ('phone:reply.elements.phone.value.trim(),', 'phone,'),
    ]
    for old, new in changes:
        if html.count(old) != 1:
            raise ValueError('Unexpected source form. Check the original invitation bundle.')
        html = html.replace(old, new)
    for start, period, hindi in (("12:00", "noon", "दोपहर"), ("6:00", "pm", "शाम"),
                                 ("10:00", "am", "सुबह"), ("7:00", "pm", "शाम")):
        old = f'<time>{start} <span data-en="{period}" data-hi="{hindi}">{period}</span></time>'
        if html.count(old) != 1:
            raise ValueError("Unexpected event time")
        en = f"{start} {period} onwards"
        html = html.replace(old, f'<time data-en="{en}" data-hi="{hindi} {start} बजे से">{en}</time>')
    return html


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('bundle', type=Path)
    parser.add_argument('target', type=Path)
    args = parser.parse_args()
    with ZipFile(args.bundle) as source:
        for card in ('tilak', 'haldi', 'wedding'):
            for order in ('paridhi', 'pranjal'):
                path = f'invite-pwp-{card}-{order}/index.html'
                dest = args.target / path
                dest.parent.mkdir(exist_ok=True, parents=True)
                dest.write_text(update_invitation(source.read(path).decode('utf-8')), encoding='utf-8')
