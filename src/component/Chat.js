// // import React from 'react';
// // import {View} from 'react-native';
// // import {GiftedChat} from 'react-native-gifted-chat';
// // import {sendMessage} from '../redux/main/mainThunk';
// // import {useDispatch} from 'react-redux';

// // export class Chat extends React.Component {
// //   constructor(props) {
// //     super(props);
// //     this.phoneNumber = props.phoneNumber;
// //   }
// //   state = {
// //     messages: [],
// //   };
// //   async sendTwilloMessage(message) {
// //     try {
// //       const body = {
// //         message,
// //         phone_no: this.phoneNumber,
// //       };
// //       const res = await dispatch(sendMessage(body)).unwrap();
// //       console.log(res);
// //     } catch (err) {
// //       console.log(err);
// //     }
// //   }

// //   componentDidMount() {
// //     this.setState({
// //       messages: [
// //         {
// //           _id: 1,
// //           text: 'Hello developer',
// //           createdAt: new Date(),
// //           user: {
// //             _id: 2,
// //             name: 'Talha',
// //             // avatar: 'https://placeimg.com/140/140/any',
// //           },
// //         },
// //       ],
// //     });
// //   }

// //   onSend(messages = []) {
// //     console.log(messages[0].text);
// //     this.sendTwilloMessage(messages[0].text);
// //     // this.setState(previousState => ({
// //     //   messages: GiftedChat.append(previousState.messages, messages),
// //     // }));
// //   }

// //   render() {
// //     console.log(this.phoneNumber);

// //     return (
// //       <GiftedChat
// //         keyboardShouldPersistTaps="handled"
// //         messages={this.state.messages}
// //         onSend={messages => this.onSend(messages)}
// //         user={{
// //           _id: 1,
// //         }}
// //       />
// //     );
// //   }
// // }
// import React, { useState, useEffect } from 'react';
// import { GiftedChat } from 'react-native-gifted-chat';
// import { useDispatch } from 'react-redux';
// import { sendMessage } from '../redux/main/mainThunk';

// const Chat = ({ phoneNumber }) => {
//   const dispatch = useDispatch(); // Hook to access dispatch
//   const [messages, setMessages] = useState([]); // Hook for messages state

//   // Function to send message via Twilio
//   const sendTwilloMessage = async (message) => {
//     try {
//       const body = {
//         message,
//         phone_no: phoneNumber,
//       };
//       const res = await dispatch(sendMessage(body)).unwrap();
//       console.log(res);
//     } catch (err) {
//       console.log(err);
//     }
//   };

//   // Set initial messages when the component mounts
//   useEffect(() => {
//     setMessages([
//       {
//         _id: 1,
//         text: 'Hello developer',
//         createdAt: new Date(),
//         user: {
//           _id: 2,
//           name: 'Talha',
//           // avatar: 'https://placeimg.com/140/140/any',
//         },
//       },
//     ]);
//   }, []);

//   // Handle sending messages
//   const onSend = (newMessages = []) => {
//     console.log(newMessages[0].text);
//     sendTwilloMessage(newMessages[0].text);
//     setMessages((previousMessages) => GiftedChat.append(previousMessages, newMessages));
//   };

//   return (
//     <GiftedChat
//       keyboardShouldPersistTaps="handled"
//       messages={messages}
//       onSend={(newMessages) => onSend(newMessages)}
//       user={{
//         _id: 1,
//       }}
//     />
//   );
// };

// export default Chat;
import React, { useState, useEffect } from 'react';
import { GiftedChat, InputToolbar } from 'react-native-gifted-chat';
import { useDispatch } from 'react-redux';
import { getMessages, sendMessage } from '../redux/main/mainThunk';
import Toast from 'react-native-toast-message';
import { useSelector } from 'react-redux';

const Chat = ({ phoneNumber }) => {
  const dispatch = useDispatch();
  const [messages, setMessages] = useState([]);

  const userData = useSelector(state => state.auth);
  const hasTextSendPermission = userData.userData?.role_permissions?.some(
    perm => perm.toLowerCase() === 'text send'
  );
  console.log('user chat', userData.userData)
  useEffect(() => {
    getChat();
  }, []);

  const getChat = async () => {
    try {
      const res = await dispatch(getMessages(phoneNumber)).unwrap();
      setMessages(
        res.data
          .map(elem => ({
            ...elem,
            user: {
              _id: elem.to_number,
              name: 'Client',
            },
            text: elem.message,
            _id: elem.id,
          }))
          .reverse()
      );
    } catch (err) {
      console.log(err);
    }
  };

  const sendTwilloMessage = async message => {
    try {
      const body = {
        message: message[0].text,
        phone_no: phoneNumber,
      };
      await dispatch(sendMessage(body)).unwrap();
      getChat();
    } catch (err) {
      console.log(err);
      Toast.show({
        type: 'error',
        text1: 'Failed',
        text2: 'Enter valid phone no.',
      });
    }
  };

  const onSend = (newMessages = []) => {
    if (hasTextSendPermission) {
      sendTwilloMessage(newMessages);
    }
  };

  return (
    <GiftedChat
      keyboardShouldPersistTaps="handled"
      messages={messages}
      onSend={newMessages => onSend(newMessages)}
      user={{
        _id: phoneNumber,
      }}
      renderInputToolbar={props =>
        hasTextSendPermission ? <InputToolbar {...props} /> : null
      }
    />
  );
};

export default Chat;

