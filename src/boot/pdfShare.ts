import { boot } from 'quasar/wrappers';
// import { useRouter } from 'vue-router';
import { PdfShare } from 'src/plugins';
import { usePdfUriPath } from 'src/stores/pdfUri';

export default boot(({ router }) => {
  // const router = useRouter();
  // console.log(app);
  // PdfShare.getCachedPdf('pdfReceived', (info) => {
  //   console.log(info);
  //   router?.push('/UploadNewBill').catch((err) => {
  //     console.error(err);
  //   });
  // }).catch((err) => console.log('BOOTING', err));
  if (typeof PdfShare !== 'undefined') {
    PdfShare.addListener('pdfReceived', (info) => {
      console.log('PDFSHARE FROM WEB', info);
      if (info?.localPath.includes('pdf')) {
        const uriPath = usePdfUriPath();
        uriPath.setPdfUriPath(info?.localPath);
        router?.push('/UploadNewBill?').catch((err) => {
          console.error(err);
        });
      }
    }).catch((err) => {
      console.error(err);
    });
  }
});
