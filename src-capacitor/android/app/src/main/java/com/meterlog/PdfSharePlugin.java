package com.meterlog;

import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;

@CapacitorPlugin(name = "PdfShare")
public class PdfSharePlugin extends Plugin {
    private JSObject pendingData = null;
    private String absolutePath = null;
    @Override
    public void load() {
        super.load();

        // Get the initial intent when the app is launched via a share action
        Intent intent = bridge.getActivity().getIntent();
        handleIntent(intent);
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        super.handleOnNewIntent(intent);

        // Handle subsequent intents if the app is already running
        handleIntent(intent);
    }

//    @Override
//    protected void handleOnResume() {
//        super.handleOnResume();
//        sendPendingData();
//    }

    private void handleIntent(Intent intent) {
        String action = intent.getAction();
        String type = intent.getType();

        // Check if the intent is a "send" action and specifically for a PDF
        if (Intent.ACTION_SEND.equals(action) && type != null) {
            if ("application/pdf".equals(type)) {
                // Get the URI of the shared file
                Uri pdfUri = (Uri) intent.getParcelableExtra(Intent.EXTRA_STREAM);

                if (pdfUri != null) {
                    try {
                        // Open an InputStream to the file using the ContentResolver
                        InputStream inputStream = getContext().getContentResolver().openInputStream(pdfUri);

                        if (inputStream != null) {
                            // Define a temporary filename for the saved file
                            String tempFileName = "shared_pdf_" + System.currentTimeMillis() + ".pdf";

                            // Save the file to the app's cache directory
                            File tempFile = saveFileFromInputStream(getContext(), inputStream, tempFileName);

                            if (tempFile != null) {
                                // Create the JSObject to send data back to the web view
                                JSObject ret = new JSObject();
                                ret.put("uri", pdfUri.toString());
                                ret.put("localPath", tempFile.getAbsolutePath());
                                absolutePath = tempFile.getAbsolutePath();
                                // Notify the web part of the plugin with the file paths
                                notifyListeners("pdfReceived", ret);
                                pendingData = ret;
                                System.out.println("Stored pending data. Waiting for web view to be ready.");
                                System.out.println(ret);
                                // Attempt to send the event immediately
//                                sendPendingData();
                            }

                            // It's important to close the stream to release resources
                            inputStream.close();
                        }
                    } catch (Exception e) {
                        // Log any errors that occur during file processing
                        System.err.println("Error processing shared PDF: " + e.getMessage());
                        e.printStackTrace();
                    }
                }
            }
        }
    }


//    @Override
//    public void addListener(PluginCall call) {
//        super.addListener(call);
//        sendPendingData();
//    }

//    private void sendPendingData() {
//        if (pendingData != null) {
//            // Check if a listener is attached before notifying
//            // This is a safety check to avoid a null reference
//            // notifyListeners requires the web view to be ready
//            if (!hasListeners("pdfReceived") && bridge.getWebView() != null) {
//                notifyListeners("pdfReceived", pendingData);
//                System.out.println("Has Listener"+ hasListeners("pdfReceived") );
//                pendingData = null; // Clear the data after sending
//            }
//        }
//    }



    private File saveFileFromInputStream(Context context, InputStream inputStream, String fileName) throws IOException {
        File tempFile = new File(context.getCacheDir(), fileName);

        try (OutputStream outputStream = new FileOutputStream(tempFile)) {

            // Use a buffer to read and write the data in chunks
            byte[] buffer = new byte[1024];
            int readBytes;
            while ((readBytes = inputStream.read(buffer)) != -1) {
                outputStream.write(buffer, 0, readBytes);
            }
            outputStream.flush();
            return tempFile;
        }
        // Ensure streams are closed in the finally block
    }

    // An example of a simple plugin method if you need to expose functionality
    @PluginMethod()
    public void echo(PluginCall call) {
        String value = call.getString("value");
        JSObject ret = new JSObject();
        ret.put("value", value);
        call.resolve(ret);
    }

    @PluginMethod()
    public void getCachedPdf(PluginCall call){
        JSObject ret = new JSObject();
        ret.put("localPath", absolutePath);
        notifyListeners("pdfReceived", ret);
        System.out.println("PATH :"+absolutePath);
        call.resolve(ret);

    }

}
