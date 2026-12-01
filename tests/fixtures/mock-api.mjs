import { readFileSync, writeFileSync } from 'node:fs';
const path = process.env.MOCK_STATE;
globalThis.fetch = async (input, options = {}) => {
  const db = JSON.parse(readFileSync(path, 'utf8'));
  const url = new URL(input),
    body = options.body ? JSON.parse(options.body) : null;
  const method = options.method || 'GET',
    route = url.pathname.replace('/repos/example/site', '');
  let result,
    status = 200;
  if (url.hostname === 'api.cloudflare.com') {
    if (!options.headers.Authorization?.endsWith('dummy-ai')) throw Error('missing AI token');
    result = { success: true, result: { response: db.draft } };
  } else if (url.hostname !== 'api.github.com') throw Error('unexpected host');
  else if (route.startsWith('/collaborators/')) result = { permission: db.permission };
  else if (route === '/issues/8') result = db.issue;
  else if (route === '/issues/8/comments') result = [];
  else if (route.startsWith('/git/ref/heads/')) {
    const sha = db.refs[route.slice('/git/ref/heads/'.length)];
    if (sha) result = { object: { sha } };
    else status = 404;
  } else if (route.startsWith('/contents/')) {
    const value = db.commits[url.searchParams.get('ref')].files[route.slice('/contents/'.length)];
    if (value !== undefined)
      result = { encoding: 'base64', content: Buffer.from(value).toString('base64') };
    else status = 404;
  } else if (route.startsWith('/git/commits/') && method === 'GET')
    result = { tree: { sha: route.split('/').at(-1) } };
  else if (route === '/git/trees') {
    const files = { ...db.commits[body.base_tree].files };
    for (const entry of body.tree) files[entry.path] = entry.content;
    db.tree = files;
    result = { sha: 'tree' };
  } else if (route === '/git/commits') {
    const sha = 'commit' + Object.keys(db.commits).length;
    db.commits[sha] = { files: db.tree, parents: body.parents };
    result = { sha };
  } else if (route === '/git/refs') {
    const ref = body.ref.replace('refs/heads/', '');
    if (db.refs[ref]) status = 422;
    else db.refs[ref] = body.sha;
    result = {};
  } else if (route.startsWith('/git/refs/heads/')) {
    const ref = route.slice('/git/refs/heads/'.length);
    if (body.force !== false || db.commits[body.sha].parents[0] !== db.refs[ref]) status = 422;
    else db.refs[ref] = body.sha;
    result = {};
  } else if (route === '/pulls' && method === 'GET')
    result = db.prs.filter((pr) => pr.head === url.searchParams.get('head').split(':')[1]);
  else if (route === '/pulls' && method === 'POST') {
    result = { ...body, state: 'open', html_url: 'https://github.com/example/site/pull/1' };
    db.prs.push(result);
  } else throw Error(method + ' ' + route);
  writeFileSync(path, JSON.stringify(db));
  return Response.json(result ?? {}, { status });
};
