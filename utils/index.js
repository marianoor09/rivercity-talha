import {Dimensions, Linking, Platform} from 'react-native';
import ReactNativeBlobUtil from 'react-native-blob-util';
import Share from 'react-native-share';
import Toast from 'react-native-toast-message';
export const width = Dimensions.get('screen').width;
export const height = Dimensions.get('screen').height;
export const lightModeStyles = {
  backgroundColor: '#fff',
  textColor: '#000',
};

export const darkModeStyles = {
  backgroundColor: '#181D33',
  textColor: '#fff',
};

export const downloadReport = async (url, name) => {
  if (!url) return;

  console.log('downloading...', {url, name});
  const {fs} = ReactNativeBlobUtil;
  const dirs = fs.dirs;

  let filename = name || 'Document';
  if (!filename.toLowerCase().endsWith('.pdf')) {
    filename = `${filename}.pdf`;
  }

  if (Platform.OS === 'ios') {
    const tempPath = `${dirs.DocumentDir}/${filename}`;

    try {
      const res = await ReactNativeBlobUtil.config({
        fileCache: true,
        path: tempPath,
      }).fetch('GET', url);

      console.log('iOS download successful:', res.path());

      const shareOptions = {
        url: `file://${res.path()}`,
        type: 'application/pdf',
        saveToFiles: true,
        filename: filename,
      };

      const shareResult = await Share.open(shareOptions);
      console.log('Share result:', shareResult);

      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'File downloaded successfully',
      });

      await fs.unlink(res.path());
    } catch (error) {
      console.log('iOS download/share error:', error);
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: error.message || 'File downloading failed',
      });
    }
  } else {
    // Android implementation
    const downloadPath = `${dirs.LegacyDownloadDir}/${filename}`;

    try {
      const res = await ReactNativeBlobUtil.config({
        fileCache: true,
        addAndroidDownloads: {
          useDownloadManager: true,
          notification: true,
          title: filename,
          path: downloadPath,
          mime: 'application/pdf',
          description: 'Downloading document',
        },
      }).fetch('GET', url);
      Linking.openURL(res.path());

      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'File downloaded successfully',
      });
    } catch (error) {
      console.log('Android download error:', error);
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: error.message || 'File downloading failed',
      });
    }
  }
};


