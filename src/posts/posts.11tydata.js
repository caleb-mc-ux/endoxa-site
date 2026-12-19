// Posts keep their old WordPress addresses: /YYYY/MM/DD/slug/
const pad = (n) => String(n).padStart(2, "0");

export default {
  layout: "layouts/post.njk",
  eleventyComputed: {
    permalink: (data) => {
      if (data.permalink) return data.permalink;
      const d = data.page.date;
      return `/${d.getUTCFullYear()}/${pad(d.getUTCMonth() + 1)}/${pad(d.getUTCDate())}/${data.page.fileSlug.replace(/^\d{4}-\d{2}-\d{2}-/, "")}/`;
    },
  },
};
