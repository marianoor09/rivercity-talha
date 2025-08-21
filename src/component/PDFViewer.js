import React, { useState } from 'react';
import { Modal, View, TouchableOpacity, Text, StyleSheet, Platform, ActivityIndicator, Alert, Image } from 'react-native';
import Pdf from 'react-native-pdf';
import RNFS from 'react-native-fs';
import Toast from 'react-native-toast-message';
import Share from 'react-native-share';

const PDFViewer = ({ visible, onClose, source, fileName, currentStyles }) => {
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [showMore, setShowMore] = useState(false);

  const handleDownload = async () => {
    if (!source) {
      console.log('PDFViewer: No source URL provided');
      return;
    }
    
    console.log('PDFViewer: Starting download...');
    console.log('PDFViewer: Source URL:', source);
    console.log('PDFViewer: File name:', fileName);
    
    // Check if URL is accessible
    try {
      const response = await fetch(source, { method: 'HEAD' });
      console.log('PDFViewer: URL accessibility check - Status:', response.status);
      console.log('PDFViewer: URL accessibility check - Headers:', response.headers);
    } catch (urlError) {
      console.log('PDFViewer: URL accessibility check failed:', urlError);
    }
    
    try {
      setDownloading(true);
      const downloadFileName = fileName || source.split('/').pop().split('?')[0] || 'file.pdf';
      
      // For iOS, ensure we have a valid filename and path
      const cleanFileName = downloadFileName.replace(/[^a-zA-Z0-9.-]/g, '_');
      const destPath = Platform.OS === 'ios' 
        ? `${RNFS.DocumentDirectoryPath}/${cleanFileName}`
        : `${RNFS.DocumentDirectoryPath}/${downloadFileName}`;
      
      console.log('PDFViewer: Download file name:', downloadFileName);
      console.log('PDFViewer: Destination path:', destPath);
      console.log('PDFViewer: Platform:', Platform.OS);
      
      // Check if destination directory exists
      const destDir = destPath.substring(0, destPath.lastIndexOf('/'));
      console.log('PDFViewer: Destination directory:', destDir);
      
      try {
        const dirExists = await RNFS.exists(destDir);
        console.log('PDFViewer: Directory exists:', dirExists);
        if (!dirExists) {
          console.log('PDFViewer: Creating directory...');
          await RNFS.mkdir(destDir);
        }
      } catch (dirError) {
        console.log('PDFViewer: Directory check/create error:', dirError);
      }
      
      const downloadResult = await RNFS.downloadFile({
        fromUrl: source,
        toFile: destPath,
      }).promise;
      
      console.log('PDFViewer: Download result:', downloadResult);
      console.log('PDFViewer: Status code:', downloadResult.statusCode);
      console.log('PDFViewer: Bytes written:', downloadResult.bytesWritten);
      
      setDownloading(false);
      
      if (downloadResult.statusCode === 200) {
        console.log('PDFViewer: Download successful');
        
        // For iOS, share the file to make it accessible
        if (Platform.OS === 'ios') {
          try {
            const shareOptions = {
              title: 'Save PDF',
              message: 'Save this PDF to your Files app',
              url: `file://${destPath}`,
              type: 'application/pdf',
            };
            
            console.log('PDFViewer: Opening share dialog for iOS');
            await Share.open(shareOptions);
            
            Toast.show({
              type: 'success',
              text1: 'Downloaded',
              text2: 'Use the share menu to save to Files app',
            });
          } catch (shareError) {
            console.log('PDFViewer: Share error:', shareError);
            if (shareError?.message !== 'User did not share') {
              Toast.show({
                type: 'error',
                text1: 'Share failed',
                text2: shareError.message,
              });
            }
          }
        } else {
          Toast.show({
            type: 'success',
            text1: 'Downloaded',
            text2: `Saved to ${destPath}`,
          });
        }
      } else {
        console.log('PDFViewer: Download failed - Status code:', downloadResult.statusCode);
        Toast.show({
          type: 'error',
          text1: 'Download failed',
          text2: `Status: ${downloadResult.statusCode}`,
        });
      }
          } catch (e) {
        console.log('PDFViewer: Download error:', e);
        console.log('PDFViewer: Error message:', e.message);
        console.log('PDFViewer: Error stack:', e.stack);
        
        // For iOS, try alternative approach if first fails
        if (Platform.OS === 'ios') {
          console.log('PDFViewer: Trying alternative iOS download approach...');
          try {
            const altDestPath = `${RNFS.CachesDirectoryPath}/${cleanFileName}`;
            console.log('PDFViewer: Alternative path:', altDestPath);
            
            const altDownloadResult = await RNFS.downloadFile({
              fromUrl: source,
              toFile: altDestPath,
            }).promise;
            
            console.log('PDFViewer: Alternative download result:', altDownloadResult);
            
            if (altDownloadResult.statusCode === 200) {
              console.log('PDFViewer: Alternative download successful');
              setDownloading(false);
              
              // For iOS, share the file to make it accessible
              try {
                const shareOptions = {
                  title: 'Save PDF',
                  message: 'Save this PDF to your Files app',
                  url: `file://${altDestPath}`,
                  type: 'application/pdf',
                };
                
                console.log('PDFViewer: Opening share dialog for iOS (alternative)');
                await Share.open(shareOptions);
                
                Toast.show({
                  type: 'success',
                  text1: 'Downloaded',
                  text2: 'Use the share menu to save to Files app',
                });
              } catch (shareError) {
                console.log('PDFViewer: Share error (alternative):', shareError);
                if (shareError?.message !== 'User did not share') {
                  Toast.show({
                    type: 'error',
                    text1: 'Share failed',
                    text2: shareError.message,
                  });
                }
              }
              return;
            }
          } catch (altError) {
            console.log('PDFViewer: Alternative download also failed:', altError);
          }
        }
        
        setDownloading(false);
        Toast.show({
          type: 'error',
          text1: 'Download failed',
          text2: e.message,
        });
      }
  };

  const handleShare = async () => {
    if (!source) {
      console.log('PDFViewer: No source URL provided for share');
      return;
    }
    
    console.log('PDFViewer: Starting share...');
    console.log('PDFViewer: Share source URL:', source);
    console.log('PDFViewer: Share file name:', fileName);
    
    try {
      setSharing(true);
      const shareFileName = fileName || source.split('/').pop().split('?')[0] || 'file.pdf';
      const extension = shareFileName.split('.').pop().toLowerCase();
      const filePath = `${RNFS.CachesDirectoryPath}/${shareFileName}`;
      
      console.log('PDFViewer: Share file name:', shareFileName);
      console.log('PDFViewer: Share file path:', filePath);
      console.log('PDFViewer: File extension:', extension);
      
      const downloadResult = await RNFS.downloadFile({
        fromUrl: source,
        toFile: filePath,
      }).promise;
      
      console.log('PDFViewer: Share download result:', downloadResult);
      console.log('PDFViewer: Share status code:', downloadResult.statusCode);
      
      if (downloadResult.statusCode === 200) {
        console.log('PDFViewer: Share download successful, opening share dialog');
        let mimeType = 'application/octet-stream';
        if (extension === 'pdf') mimeType = 'application/pdf';
        else if (extension === 'jpg' || extension === 'jpeg') mimeType = 'image/jpeg';
        else if (extension === 'png') mimeType = 'image/png';
        
        const shareOptions = {
          title: 'Share File',
          message: 'Check out this file!',
          url: Platform.OS === 'android' ? `file://${filePath}` : filePath,
          type: mimeType,
        };
        
        console.log('PDFViewer: Share options:', shareOptions);
        await Share.open(shareOptions);
      } else {
        console.log('PDFViewer: Share download failed - Status code:', downloadResult.statusCode);
        Toast.show({
          type: 'error',
          text1: 'Share failed',
          text2: `Status: ${downloadResult.statusCode}`,
        });
      }
    } catch (error) {
      console.log('PDFViewer: Share error:', error);
      console.log('PDFViewer: Share error message:', error.message);
      if (error?.message !== 'User did not share') {
        Toast.show({
          type: 'error',
          text1: 'Share failed',
          text2: error.message,
        });
      }
    } finally {
      setSharing(false);
    }
  };

  if (!source) return null;
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: currentStyles?.backgroundColor || '#fff' }}>
        {/* Top bar with close and more icon */}
        <View style={[styles.topBar, { backgroundColor: currentStyles?.backgroundColor || '#fff' }]}> 
          <TouchableOpacity style={styles.topBtn} onPress={onClose}>
            <Text style={{ color: '#007AFF', fontSize: 18 }}>Close</Text>
          </TouchableOpacity>
          <View style={styles.topBarRight}>
            <TouchableOpacity style={styles.topBtn} onPress={() => setShowMore(true)} disabled={downloading || sharing}>
              {downloading || sharing ? (
                <ActivityIndicator size="small" color="#007AFF" />
              ) : (
                <Image source={require('../assets/tabler_dots.png')} style={{ width: 24, height: 24, tintColor: '#007AFF' }} />
              )}
            </TouchableOpacity>
          </View>
        </View>
        {/* More options modal */}
        {showMore && (
          <Modal
            visible={showMore}
            transparent
            animationType="fade"
            onRequestClose={() => setShowMore(false)}
          >
            <TouchableOpacity style={styles.moreOverlay} activeOpacity={1} onPress={() => setShowMore(false)}>
              <View style={styles.moreModal}>
                <TouchableOpacity style={styles.moreOption} onPress={() => { setShowMore(false); handleDownload(); }} disabled={downloading}>
                  <Text style={styles.moreOptionText}>{downloading ? 'Downloading...' : 'Download'}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.moreOption} onPress={() => { setShowMore(false); handleShare(); }} disabled={sharing}>
                  <Text style={styles.moreOptionText}>{sharing ? 'Sharing...' : 'Share'}</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          </Modal>
        )}
        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={currentStyles?.textColor || '#007AFF'} />
            <Text style={{ color: currentStyles?.textColor || '#007AFF', marginTop: 10 }}>Loading PDF...</Text>
          </View>
        )}
        <Pdf
          source={{ uri: source, cache: true }}
          style={{ flex: 1 }}
          trustAllCerts={Platform.OS === 'android'}
          onLoadComplete={() => setLoading(false)}
          onError={error => {
            setLoading(false);
            Alert.alert('PDF Error', error.message);
          }}
        />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 40,
    paddingHorizontal: 16,
    paddingBottom: 8,
    zIndex: 10,
  },
  topBtn: {
    padding: 8,
  },
  topBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  loadingContainer: {
    position: 'absolute',
    top: '50%',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 5,
  },
  moreOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.2)',
    justifyContent: 'flex-end',
  },
  moreModal: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 20,
    paddingBottom: 40,
  },
  moreOption: {
    paddingVertical: 16,
  },
  moreOptionText: {
    fontSize: 18,
    color: '#007AFF',
    textAlign: 'center',
  },
});

export default PDFViewer; 