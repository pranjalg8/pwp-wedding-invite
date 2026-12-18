// Review mode is available only when the shared link explicitly enables it.
export function setupReview(card, order) {
 if (new URLSearchParams(location.search).get('review') !== '1') return;
 const endpoint = window.WEDDING_RSVP_URL?.replace(/\/reply\/?$/, '/feedback');
 const sections = [
  ['cover', '.cover', 'Cover'], ['intro', '.intro', 'Our invitation'],
  ['family', '#family', 'Family'], ['date', '#date', 'Date'],
  ['celebrations', '#celebrations', 'Celebrations'], ['venue', '#venue', 'Venue'],
  ['dress', '#dress', 'Dress'], ['reply', '#reply', 'RSVP'], ['closing', '.closing', 'Closing'],
 ];
 document.body.classList.add('review-mode');
 const notice = document.createElement('div'); notice.className = 'review-notice';
 notice.textContent = 'Review mode · tap “Comment” on any section'; document.body.append(notice);
 window.setTimeout(() => notice.remove(), 6000);
 const dialog = document.createElement('dialog'); dialog.className = 'review-dialog'; dialog.setAttribute('aria-labelledby', 'review-dialog-title');
 dialog.innerHTML = `<form method="dialog" class="review-form"><div class="review-form-heading"><h2 id="review-dialog-title">Leave a comment</h2><button type="button" class="review-close" aria-label="Close comment form">×</button></div><p class="review-section-name"></p><label for="review-name">Your name</label><input id="review-name" name="name" maxlength="80" autocomplete="name" required><label for="review-message">Your feedback</label><textarea id="review-message" name="message" maxlength="2000" rows="5" required></textarea><p class="review-status" role="status" aria-live="polite"></p><button type="submit" class="review-submit">Send comment</button></form>`;
 document.body.append(dialog);
 const form = dialog.querySelector('form'), status = dialog.querySelector('.review-status');
 let section = 'cover';
 dialog.querySelector('.review-close').addEventListener('click', () => dialog.close());
 sections.forEach(([key, selector, label]) => {
  const target = document.querySelector(selector); if (!target) return;
  const button = document.createElement('button'); button.type = 'button'; button.className = 'review-trigger';
  button.textContent = '✎ Comment'; button.setAttribute('aria-label', 'Comment on ' + label);
  button.addEventListener('click', () => { section = key; status.textContent = ''; form.elements.message.value = ''; dialog.querySelector('.review-section-name').textContent = label; dialog.showModal(); });
  target.append(button);
 });
 form.addEventListener('submit', async event => {
  event.preventDefault(); const button = form.querySelector('.review-submit');
  if (!endpoint) { status.textContent = 'Comments are unavailable right now. Please try again later.'; return; }
  button.disabled = true; status.textContent = 'Sending…';
  try {
   const response = await fetch(endpoint, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({name:form.elements.name.value.trim(), message:form.elements.message.value.trim(), section, card:['15feb','baraat'].includes(card)?card:'both', order})});
   if (!response.ok) throw new Error('Comment not saved');
   form.elements.message.value = ''; status.textContent = 'Thank you! Your comment has been sent.';
  } catch { status.textContent = 'Could not send your comment. Please try again.'; }
  finally { button.disabled = false; }
 });
}
