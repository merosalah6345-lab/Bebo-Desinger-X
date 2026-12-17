export const codes={
car:`// Two-wheel car | L298N, ENA & ENB jumpers on
const int IN1 = 7, IN2 = 6, IN3 = 5, IN4 = 4;

void drive(int left, int right) {
  digitalWrite(IN1, left > 0);
  digitalWrite(IN2, left < 0);
  digitalWrite(IN3, right > 0);
  digitalWrite(IN4, right < 0);
}

void setup() {
  for (int pin = 4; pin <= 7; pin++) pinMode(pin, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  Serial.println("Forward");
  drive(1, 1);
  delay(1600);
  Serial.println("Right turn");
  drive(1, 0);
  delay(790);
  drive(0, 0);
  delay(300);
}`,
sonar:`// HC-SR04 on 7,8. Servo pulses on 9
void setup() {
  Serial.begin(9600);
  pinMode(7, OUTPUT);
  pinMode(8, INPUT);
  pinMode(9, OUTPUT);
}
void loop() {
  digitalWrite(7, LOW);
  delayMicroseconds(3);
  digitalWrite(7, HIGH);
  delayMicroseconds(12);
  digitalWrite(7, LOW);
  long cm = pulseIn(8, HIGH, 27000) / 58;
  Serial.print(cm);
  Serial.println(" cm");
  int us = map(constrain(cm, 0, 200), 0, 200, 1000, 2000);
  for (int i=0; i<5; i++) {
    digitalWrite(9, HIGH);
    delayMicroseconds(us);
    digitalWrite(9, LOW);
    delay(18);
  }
}`,
blink:`void setup() {
  pinMode(13, OUTPUT);
}
void loop() {
  digitalWrite(13, HIGH);
  delay(750);
  digitalWrite(13, LOW);
  delay(500);
}`,
ldr:`void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
}
void loop() {
  int light = analogRead(A0);
  Serial.println(light);
  digitalWrite(13, light < 500);
  delay(100);
}`,
step:`// Nano + DRV8825, full steps
void setup() {
  pinMode(2, OUTPUT);
  pinMode(3, OUTPUT);
}
void loop() {
  for (int dir=0; dir<2; dir++) {
    digitalWrite(2, dir);
    for (int step=0; step<100; step++) {
      digitalWrite(3, HIGH);
      delayMicroseconds(10);
      digitalWrite(3, LOW);
      delay(14);
    }
    delay(300);
  }
}`,
button:`void setup() {
  pinMode(2, INPUT_PULLUP);
  pinMode(13, OUTPUT);
}
void loop() {
  digitalWrite(13, !digitalRead(2));
}`,
blank:`void setup() {
  // Configure pins here
}

void loop() {
  // Write your code here
}`
}
codes.auto=codes.car.split('void setup')[0]+`void setup() {
  for (int pin = 4; pin <= 7; pin++) pinMode(pin, OUTPUT);
  pinMode(9, OUTPUT);
  pinMode(8, INPUT);
  Serial.begin(9600);
}

void loop() {
  digitalWrite(9, HIGH);
  delayMicroseconds(12);
  digitalWrite(9, LOW);
  long distance = pulseIn(8, HIGH, 27000) / 58;
  Serial.println(distance);
  if (distance < 26) {
    drive(1, -1);
    delay(380);
  } else {
    drive(1, 1);
    delay(75);
  }
}`;
codes.lcd=`#include <Wire.h>
void nibble(byte data) {
  Wire.beginTransmission(0x27);
  Wire.write(data | 12);
  Wire.write(data | 8);
  Wire.endTransmission();
  delayMicroseconds(60);
}
void sendLCD(byte value, byte rs) {
  nibble((value & 0xf0) | rs);
  nibble((value << 4) | rs);
}
void setup() {
  Wire.begin();
  delay(55);
  nibble(0x30);
  delay(6);
  nibble(0x30);
  nibble(0x30);
  nibble(0x20);
  sendLCD(0x28, 0);
  sendLCD(0x0c, 0);
  sendLCD(1, 0);
  delay(3);
  const char text[] = "Hello, VoltLab!";
  for (int i=0; text[i]; i++) sendLCD(text[i], 1);
}
void loop() {}
`;
