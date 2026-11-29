'use strict';

hexo.extend.generator.register('yubo-search', function (locals) {
  const stripHtml = hexo.extend.helper.get('strip_html');
  const urlFor = hexo.extend.helper.get('url_for').bind(this);
  const entries = locals.posts.sort('-date').map(post => ({
    title: post.title,
    url: urlFor(post.path),
    description: post.description || '',
    categories: post.categories.map(category => category.name),
    tags: post.tags.map(tag => tag.name),
    content: stripHtml(post.content || '').replace(/\s+/g, ' ').trim()
  }));

  return { path: 'search.json', data: JSON.stringify(entries) };
});
