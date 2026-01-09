import React from 'react';

const ChatPanel = () => {
  return (
    <div className="card chat-panel">
      <div className="panel-title">聊天</div>
      <div className="chat-body">聊天功能后续接入弹幕/IM 服务。</div>
      <div className="chat-input">
        <input placeholder="说点什么..." />
        <button className="btn primary">发送</button>
      </div>
    </div>
  );
};

export default ChatPanel;
