import React, { useState, useEffect } from 'react';
import './App.css'; // 스타일 파일이 있다면 유지

function App() {
  const [keypadData, setKeypadData] = useState([]);
  const [sessionId, setSessionId] = useState("");
  const [inputHashes, setInputHashes] = useState([]); 
  const [statusMessage, setStatusMessage] = useState(""); // 상태 메시지

  // 1. 화면이 켜지면 백엔드에서 키패드 이미지를 가져옴
  useEffect(() => {
    fetch('http://127.0.0.1:5000/api/keypad')
      .then(res => res.json())
      .then(data => {
        setKeypadData(data.layout);
        setSessionId(data.session_id);
      })
      .catch(error => {
        console.error("에러:", error);
        setStatusMessage("서버 연결 실패 (백엔드를 켜주세요)");
      });
  }, []);

  // 2. 키패드 클릭 시 배열에 해시값 저장
  const handleClick = (hashValue) => {
    if (hashValue === "empty") return; // 빈칸 클릭 무시
    
    setInputHashes(prev => [...prev, hashValue]);
    console.log("현재 입력값:", [...inputHashes, hashValue]); 
  };

  // 3. [입력 완료] 버튼 클릭 시 백엔드로 전송
  const handleSubmit = () => {
    if (inputHashes.length === 0) {
      alert("비밀번호를 입력해주세요.");
      return;
    }

    // 백엔드로 데이터 전송 (POST)
    fetch("http://127.0.0.1:5000/api/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        session_id: sessionId,
        input_hashes: inputHashes
      }),
    })
    .then(res => res.json())
    .then(data => {
      setStatusMessage(`성공! 백엔드 응답: ${data.message}`);
      alert("전송 완료! 백엔드 터미널을 확인하세요.");
      setInputHashes([]); // 입력 초기화
    })
    .catch(error => {
      console.error("전송 에러:", error);
      setStatusMessage("전송 실패.");
    });
  };

  return (
    <div style={{ textAlign: 'center', marginTop: '50px', fontFamily: 'Arial' }}>
      <h1>🔐 E2E 보안 키패드</h1>
      
      {/* 상태 메시지 표시 */}
      <p style={{ color: 'blue', fontWeight: 'bold' }}>{statusMessage}</p>

      <h3>입력된 개수: {inputHashes.length}개</h3>

      <div style={{ 
        display: 'grid', gridTemplateColumns: 'repeat(4, 80px)', gap: '10px', 
        justifyContent: 'center', margin: '30px auto', maxWidth: '400px'
      }}>
        {keypadData.map((item, index) => (
          <div key={index} 
            onClick={() => handleClick(item.hash)} 
            style={{ 
              width: '80px', height: '80px', 
              border: '1px solid #ccc', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              backgroundColor: '#f9f9f9'
            }}
          >
            {/* 이미지가 있으면 보여주고, 없으면 빈칸 */}
            {item.image ? (
              <img src={item.image} alt="key" style={{ width: '100%', height: '100%' }} />
            ) : null}
          </div>
        ))}
      </div>

      <div style={{ marginTop: '20px' }}>
        <button onClick={() => setInputHashes([])} style={{ padding: '10px 20px', marginRight: '10px' }}>
          지우기
        </button>
        <button onClick={handleSubmit} style={{ padding: '10px 20px', backgroundColor: '#4CAF50', color: 'white', border: 'none' }}>
          입력 완료
        </button>
      </div>
    </div>
  );
}

export default App;