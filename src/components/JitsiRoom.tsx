import React from 'react';
import { JitsiMeeting } from '@jitsi/react-sdk';
import { PhoneOff, Video } from 'lucide-react';

interface Props {
  roomName: string;
  displayName: string;
  onClose: () => void;
}

export default function JitsiRoom({ roomName, displayName, onClose }: Props) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col overflow-hidden animate-fade-in">
      
      {/* Top Floating Bar */}
      <div className="bg-slate-900/90 border-b border-slate-800/80 px-6 py-3 flex justify-between items-center backdrop-blur-md">
        <div className="flex items-center gap-3">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
          </span>
          <div className="flex items-center gap-2">
            <Video className="w-4 h-4 text-blue-400" />
            <span className="text-xs font-bold text-slate-200 tracking-wide uppercase">
              Live Interactive Class
            </span>
          </div>
        </div>

        {/* Leave Class Action Button */}
        <button 
          onClick={onClose} 
          className="inline-flex items-center gap-2 bg-rose-600 hover:bg-rose-700 text-white px-4 py-1.5 rounded-full text-xs font-bold transition-all duration-200 shadow-lg shadow-rose-600/20 active:scale-95"
        >
          <PhoneOff className="w-3.5 h-3.5" />
          <span>Leave Class</span>
        </button>
      </div>

      {/* Video Container Area */}
      <div className="flex-grow w-full h-full relative bg-slate-950">
        <JitsiMeeting
          domain="meet.jit.si"
          roomName={roomName}
          configOverwrite={{ 
            startWithAudioMuted: true, 
            disableModeratorIndicator: false,
            toolbarButtons: [
              'microphone', 'camera', 'closedcaptions', 'desktop', 'fullscreen',
              'fudeviceselection', 'hangup', 'chat', 'raisehand', 'videoquality',
              'tileview', 'download', 'help', 'mute-everyone', 'security'
            ]
          }}
          interfaceConfigOverwrite={{ 
            DISABLE_JOIN_LEAVE_NOTIFICATIONS: true,
            SHOW_JITSI_WATERMARK: false
          }}
          userInfo={{ displayName }}
          onReadyToClose={onClose}
          getIFrameRef={(iframeRef) => {
            iframeRef.style.height = '100%';
            iframeRef.style.width = '100%';
            iframeRef.style.border = '0px';
          }}
        />
      </div>
    </div>
  );
}