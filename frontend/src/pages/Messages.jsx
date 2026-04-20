import React, { useState, useEffect, useRef } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { Send, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../config/firebase';
import { collection, query, where, onSnapshot, addDoc, serverTimestamp, orderBy } from 'firebase/firestore';

const Messages = ({ role }) => {
  const { userData, currentUser } = useAuth();
  const displayName = userData?.username || currentUser?.displayName || 'User';
  
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [contacts, setContacts] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);
  
  const messagesEndRef = useRef(null);

  // Load contacts based on role
  useEffect(() => {
    if (!currentUser) return;
    
    // Simplistic contact loading: load all users of the opposite role
    const oppositeRole = role === 'caregiver' ? 'pediatrician' : 'caregiver';
    const q = query(collection(db, 'users'), where('role', '==', oppositeRole));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setContacts(data);
      if (data.length > 0 && !selectedContact) {
        setSelectedContact(data[0]);
      }
    });
    
    return unsubscribe;
  }, [currentUser, role]);

  // Load messages for selected contact
  useEffect(() => {
    if (!currentUser || !selectedContact) return;
    
    // We fetch messages where current user is involved with the selected contact
    const q = query(
      collection(db, 'messages'),
      orderBy('timestamp', 'asc')
    );
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      // Filter in memory for simplicity to avoid complex composite index requirement
      const filtered = data.filter(m => 
        (m.senderId === currentUser.uid && m.receiverId === selectedContact.id) ||
        (m.senderId === selectedContact.id && m.receiverId === currentUser.uid)
      );
      setMessages(filtered);
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    });
    
    return unsubscribe;
  }, [currentUser, selectedContact]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedContact) return;
    
    try {
      await addDoc(collection(db, 'messages'), {
        text: newMessage,
        senderId: currentUser.uid,
        receiverId: selectedContact.id,
        timestamp: serverTimestamp()
      });
      setNewMessage('');
    } catch (err) {
      console.error('Error sending message:', err);
    }
  };

  return (
    <DashboardLayout role={role} userName={displayName}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ fontSize: '1.8rem', marginBottom: '0.25rem', background: 'linear-gradient(135deg, var(--color-lavender-deep), var(--color-pink-deep))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Messages</h2>
          <p style={{ color: 'var(--color-text-light)', margin: 0 }}>Real-time chat with {role === 'caregiver' ? 'your pediatrician' : 'caregivers'} ✨</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(250px, 1fr) 3fr', gap: '1.5rem', height: '65vh' }}>
        {/* Contacts Sidebar */}
        <div className="card" style={{ padding: '1rem', overflowY: 'auto' }}>
           <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: 'var(--color-text-heading)' }}>Contacts</h3>
           <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
             {contacts.map(contact => (
               <div 
                 key={contact.id}
                 onClick={() => setSelectedContact(contact)}
                 style={{ 
                   display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', 
                   background: selectedContact?.id === contact.id ? 'var(--color-lavender-light)' : 'transparent',
                   borderRadius: '12px', cursor: 'pointer', transition: 'background 0.2s'
                 }}
               >
                 <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--color-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-lavender-deep)' }}>
                   <User size={20} />
                 </div>
                 <span style={{ fontWeight: 600, color: 'var(--color-text-main)' }}>{contact.name || contact.email || 'User'}</span>
               </div>
             ))}
             {contacts.length === 0 && <p style={{ color: 'var(--color-text-light)', fontSize: '0.9rem', textAlign: 'center' }}>No contacts found.</p>}
           </div>
        </div>

        {/* Chat Area */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}>
          {/* Chat Header */}
          {selectedContact ? (
            <>
              <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--color-lavender-light)', background: '#fafafa', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--color-pink-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-pink-deep)' }}>
                  <User size={24} />
                </div>
                <h3 style={{ margin: 0, color: 'var(--color-text-heading)' }}>{selectedContact.name || selectedContact.email || 'User'}</h3>
              </div>
              
              {/* Messages Container */}
              <div style={{ flex: 1, padding: '1.5rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem', background: 'var(--color-bg)' }}>
                 {messages.length === 0 ? (
                   <p style={{ textAlign: 'center', color: 'var(--color-text-light)', marginTop: 'auto', marginBottom: 'auto' }}>No messages yet. Send a message to start!</p>
                 ) : (
                   messages.map(msg => {
                     const isMine = msg.senderId === currentUser.uid;
                     return (
                       <div key={msg.id} style={{ 
                         alignSelf: isMine ? 'flex-end' : 'flex-start',
                         maxWidth: '70%',
                         background: isMine ? 'var(--color-primary)' : 'white',
                         color: isMine ? 'white' : 'var(--color-text-main)',
                         padding: '0.8rem 1.25rem',
                         borderRadius: isMine ? '18px 18px 0 18px' : '18px 18px 18px 0',
                         boxShadow: 'var(--shadow-sm)'
                       }}>
                         <div>{msg.text}</div>
                       </div>
                     )
                   })
                 )}
                 <div ref={messagesEndRef} />
              </div>
              
              {/* Input Area */}
              <div style={{ padding: '1.25rem', background: 'white', borderTop: '1px solid var(--color-lavender-light)' }}>
                 <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '1rem' }}>
                   <input 
                     type="text" 
                     value={newMessage}
                     onChange={e => setNewMessage(e.target.value)}
                     placeholder="Type a message..."
                     style={{ flex: 1, padding: '0.8rem 1.25rem', borderRadius: '30px', border: '1px solid var(--color-lavender-light)', outline: 'none' }}
                   />
                   <button type="submit" className="btn btn-primary" style={{ width: '48px', height: '48px', padding: 0, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                     <Send size={20} />
                   </button>
                 </form>
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-light)' }}>
              Select a contact to start chatting.
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Messages;
