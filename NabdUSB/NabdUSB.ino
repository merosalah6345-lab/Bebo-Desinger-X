// NABD USB v1 | UNO R3, L298N. ENA/ENB jumpers OFF, 10k pulldowns.
// USB Serial 9600. One bounded pulse per command. No automatic restart.
const byte enA=8, enB=9, a1=7, a2=6, b1=5, b2=4;
unsigned long since;
bool moving=false;
void halt(){
  digitalWrite(enA, LOW); digitalWrite(enB, LOW);
  for(byte p=4;p<=7;p++) digitalWrite(p,LOW);
  moving=false;
}
void setup(){
  for(byte p=4;p<=12;p++){digitalWrite(p,LOW);pinMode(p,OUTPUT);}
  halt(); Serial.begin(9600);
  Serial.println("NABD-USB-1");
}
void loop(){
  if(moving && (unsigned long)(millis()-since)>=300) halt();
  if(!Serial.available()) return;
  char c=Serial.read();
  if(c=='?'){halt();Serial.println("NABD-USB-1");return;}
  if(c=='S'){halt();Serial.println("S");return;}
  if(c=='F'||c=='B'||c=='L'||c=='R'){
    if(moving)return;
    bool left=(c=='F'||c=='R'),right=(c=='F'||c=='L');
    digitalWrite(a1,left); digitalWrite(a2,!left);
    digitalWrite(b1,right); digitalWrite(b2,!right);
    since=millis(); moving=true;
    digitalWrite(enA,HIGH); digitalWrite(enB,HIGH);
  } else if(c=='A'||c=='a') digitalWrite(10,c=='A');
  else if(c=='C'||c=='c') digitalWrite(11,c=='C');
  else if(c=='D'||c=='d') digitalWrite(12,c=='D');
  else {halt();return;}
  Serial.println(c);
}