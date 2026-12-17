
module.exports = settings => ({ body, header, footer, hasStatusBanner, landscape = false }) => {

  const params = {
    method: 'POST',
    headers: { 'Content-type': 'application/json' },
    body: JSON.stringify({
      template: body,
      noRender: true,
      pdfOptions: {
        landscape,
        displayHeaderFooter: true,
        headerTemplate: header,
        footerTemplate: footer,
        margin: {
          top: hasStatusBanner ? 150 : 100,
          left: 25,
          right: 25,
          bottom: 125
        }
      }
    })
  };

  return fetch(`${settings.pdfService}/convert`, params)
    .then(response => {
      if (response.status > 299) {
        throw new Error(`Error generating PDF - generator responded ${response.status}`);
      }
      return response;
    });

};
