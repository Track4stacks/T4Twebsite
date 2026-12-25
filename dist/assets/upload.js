// The team's page for adding and removing pupmonials. Each change is saved to the website's
// GitHub repository, which updates the site. The key stays in this tab and is never stored by the page.
const main = document.querySelector('.upload');
const { repo, branch } = main.dataset;
const connect = document.querySelector('#connect');
const add = document.querySelector('#add');
const current = document.querySelector('#current');
const list = current.querySelector('ul');
const preview = add.querySelector('.upload-preview');
const LIST_FILES = ['content/pupmonials.json', 'dist/assets/pupmonials.json'];
const LONGEST_SIDE = 1400;
let key = '';
let busy = false;

const say = (form, text, error) => {
  const status = form.querySelector('.form-status');
  status.textContent = text;
  status.classList.toggle('error', Boolean(error));
};

class ApiError extends Error {
  constructor(status) { super(`GitHub answered ${status}`); this.status = status; }
}
const api = async (path, body, method = body ? 'POST' : 'GET') => {
  const response = await fetch(`https://api.github.com/repos/${repo}${path}`, {
    method,
    cache: 'no-store',
    headers: { Authorization: `Bearer ${key}`, Accept: 'application/vnd.github+json' },
    body: body && JSON.stringify(body),
  });
  if (!response.ok) throw new ApiError(response.status);
  return response.json();
};
const problem = error => {
  if (error instanceof ApiError && error.status === 401) return 'That key didn’t work. It may be mistyped or expired.';
  if (error instanceof ApiError && [403, 404].includes(error.status)) return 'That key can’t change the website. Check that it covers the website’s repository, with Contents set to “Read and write”.';
  if (error instanceof ApiError) return 'GitHub couldn’t save that. Please try again.';
  if (error instanceof TypeError) return 'We couldn’t reach GitHub. Check your connection and try again.';
  return error.message;
};

const readList = async ref => {
  const file = await api(`/contents/${LIST_FILES[0]}?ref=${ref}`);
  const bytes = Uint8Array.from(atob(file.content.replace(/\s/g, '')), c => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
};

// One commit holds the list and the photo. If someone else saved in the meantime, start over from their version.
const save = async (message, change, tries = 3) => {
  const head = (await api(`/git/ref/heads/${branch}`)).object.sha;
  const [commit, items] = await Promise.all([api(`/git/commits/${head}`), readList(head)]);
  const { items: next, files } = change(items);
  const text = `${JSON.stringify(next, null, 2)}\n`;
  const tree = await api('/git/trees', {
    base_tree: commit.tree.sha,
    tree: [...LIST_FILES.map(path => ({ path, content: text })), ...files].map(f => ({ mode: '100644', type: 'blob', ...f })),
  });
  const saved = await api('/git/commits', { message, tree: tree.sha, parents: [head] });
  try {
    await api(`/git/refs/heads/${branch}`, { sha: saved.sha, force: false }, 'PATCH');
  } catch (error) {
    if ([409, 422].includes(error.status) && tries > 1) return save(message, change, tries - 1);
    throw error;
  }
  return next;
};
const photoFiles = (photo, sha) => ['site', 'dist'].map(folder => ({ path: folder + photo, sha }));

// Shrinks the photo for the web. Drawing it again also drops hidden details such as where it was taken.
const shrink = async file => {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error('This browser can’t open that photo. Try a JPG, or upload it from your iPhone.');
  }
  const scale = Math.min(1, LONGEST_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext('2d');
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return { url: canvas.toDataURL('image/jpeg', 0.84), width: canvas.width, height: canvas.height };
};

const show = items => {
  current.querySelector('.empty').hidden = items.length > 0;
  list.replaceChildren(...items.map(item => {
    const row = document.createElement('li');
    const name = document.createElement('b');
    name.textContent = item.dog;
    const text = document.createElement('p');
    text.append(name, item.quote ? `: “${item.quote}”` : '');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'button outline small';
    button.textContent = 'Remove';
    button.setAttribute('aria-label', `Remove ${item.dog}`);
    button.addEventListener('click', () => remove(item));
    row.append(text, button);
    return row;
  }));
};

const work = async (form, start, job) => {
  if (busy) return;
  busy = true;
  main.setAttribute('aria-busy', 'true');
  say(form, start);
  try {
    say(form, await job());
  } catch (error) {
    say(form, problem(error), true);
  } finally {
    busy = false;
    main.removeAttribute('aria-busy');
  }
};

const remove = item => {
  if (busy || !confirm(`Take ${item.dog} out of the gallery?`)) return;
  work(add, 'Removing…', async () => {
    show(await save(`Remove pupmonial: ${item.dog}`, items => ({
      items: items.filter(other => other.id !== item.id),
      files: items.some(other => other.id === item.id) ? photoFiles(item.photo, null) : [],
    })));
    return `${item.dog} was removed. The website updates in a minute or two.`;
  });
};

connect.addEventListener('submit', event => {
  event.preventDefault();
  work(connect, 'Signing in…', async () => {
    key = connect.elements.key.value.trim();
    const { permissions } = await api('');
    if (!permissions?.push) throw new ApiError(403);
    show(await readList(encodeURIComponent(branch)));
    connect.hidden = true;
    add.hidden = current.hidden = false;
    return '';
  });
});

add.elements.photo.addEventListener('change', async () => {
  preview.hidden = true;
  const [file] = add.elements.photo.files;
  if (!file) return;
  try {
    const { url } = await shrink(file);
    if (file !== add.elements.photo.files[0]) return;
    preview.src = url;
    preview.hidden = false;
    say(add, '');
  } catch (error) {
    add.elements.photo.value = '';
    say(add, problem(error), true);
  }
});

add.addEventListener('submit', event => {
  event.preventDefault();
  work(add, 'Adding the photo…', async () => {
    const value = name => add.elements[name].value.trim();
    const dog = value('dog');
    if (!dog) throw new Error('Please add the dog’s name.');
    const photo = await shrink(add.elements.photo.files[0]);
    const slug = dog.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'pup';
    const id = `${slug}-${Date.now().toString(36)}`;
    const item = {
      id, dog, owner: value('owner'), quote: value('quote').replace(/^["“”]+|["“”]+$/g, ''),
      photo: `/assets/pupmonials/${id}.jpg`, alt: `${dog}, one of the Tracks 4 Treats dogs`, width: photo.width, height: photo.height,
    };
    const blob = await api('/git/blobs', { content: photo.url.split(',')[1], encoding: 'base64' });
    show(await save(`Add pupmonial: ${dog}`, items => ({ items: [item, ...items], files: photoFiles(item.photo, blob.sha) })));
    add.reset();
    preview.hidden = true;
    return `${dog} is in! The gallery updates in a minute or two.`;
  });
});
