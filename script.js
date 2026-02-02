//====================
//初期設定

//canvasを取得
const canvas = document.getElementById("myCanvas");
const ctx = canvas.getContext("2d");

//-------ボール-------
//ボール速度の初期値
const INITIAL_SPEED = 1.5;

let ballX = canvas.width / 2;
let ballY = canvas.height / 2;
const ballRadius = 10;
let ballDX = INITIAL_SPEED;
let ballDY = -INITIAL_SPEED;

//-------パドル-------
const paddleWidth = 75;
const paddleHeight = 10;
let paddleX = (canvas.width - paddleWidth) / 2;
const paddleY = canvas.height - 20;

//ゲーム状態
let isGameOver = false;

//スコア
let score = 0;

//ハイスコア
let hightScore = localStorage.getItem("highScore");
hightScore = hightScore ? Number(hightScore) : 0;

//ライフ（残機）
let life = 3;

//MISS表示用
let showMiss = false;
let missTimer = 0;

//連続ヒット数(コンボ)
let combo = 0;

//====================
//描画処理

//ボールを描く
function drawBall(){
    ctx.beginPath();
    ctx.arc(ballX,ballY,ballRadius,0,Math.PI * 2);
    ctx.fillStyle = "red";
    ctx.fill();
}

//パドルを描く
function drawPaddle(){
    ctx.fillStyle = "blue"
    ctx.fillRect(paddleX,paddleY,paddleWidth,paddleHeight);
}

//スコアを表示する
function drawScore(){
    ctx.font = "16px Arial";
    ctx.fillStyle = "black"
    ctx.fillText("Score: " + score, 10, 20);
    ctx.fillText("High Score: " + hightScore, 10, 40);
    ctx.fillText("Life: " + life, 10, 60);
    ctx.fillText("Combo: " + combo, 10, 80);
}

//MISS描画
function drawMiss(){
    ctx.font = "24px sans-serif";
    ctx.fillStyle = "black";
    ctx.textAlign = "center";

    //MISS
    ctx.fillText("MISS",canvas.width / 2, canvas.height / 2 - 10);

    //改行して残りライフ表示
    ctx.font = "18px sans-serif"
    ctx.fillText("残りライフ ：" + life, canvas.width / 2,canvas.height / 2 + 20);

    ctx.textAlign = "left";
}
//====================
//メイン処理
function update(){
    ctx.clearRect(0,0,canvas.width,canvas.height);

    //MISS中
    if(showMiss){

        //MISSと被らないようにボールを下へ
        ballY = canvas.height / 2 + 50;
        
        drawBall();
        drawPaddle();
        drawScore();
        drawMiss();

        missTimer--;
        if(missTimer <= 0) {
            showMiss = false;
        }

        requestAnimationFrame(update);
        return;
    }

    //ゲームオーバー処理
    if(isGameOver){
        ctx.font = "24px sans-serif"
        ctx.fillStyle = "black";
        ctx.fillText("ゲームオーバー",140,160);
        ctx.fillText("クリックでリスタート",120,190);
        return;
    }

    drawBall();
    drawPaddle();
    drawScore();

    //壁で反射（左右・上）
    //左の壁
    if (ballX + ballDX - ballRadius <= 0){
        ballDX = -ballDX;
    }
    //右の壁
    if(ballX + ballDX + ballRadius >= canvas.width){
        ballDX = -ballDX;
    }
    //上の壁に当たったら跳ね返る
    if (ballY + ballDY - ballRadius <= 0){
        ballDY = -ballDY;
    }

    //パドルに当たったら跳ね返る
    if(
        ballDY > 0 &&
        ballY + ballRadius >= paddleY &&
        ballX >= paddleX &&
        ballX <= paddleX + paddleWidth
    ){
        ballDY = -ballDY;
        ballY = paddleY - ballRadius;
        
        combo++;            //コンボ増加
        score += combo;     //ボーナスポイント加点
    }

    //下に落ちたらゲームオーバー
    if (ballY + ballRadius > canvas.height){
        life--;

        combo = 0;
        if (life <= 0){
            //ゲームオーバー
            isGameOver = true;

            //MISSは表示しない
            showMiss = false;

            //ハイスコア更新
            if(score > hightScore){
                hightScore = score;
                localStorage.setItem("highScore", hightScore);
            }
        }else{
            //まだライフがある→ボールをリセット
            showMiss = true
            missTimer = 60;

            ballX = canvas.width / 2;
            ballY = canvas.height / 2;
            ballDX = INITIAL_SPEED;
            ballDY = -INITIAL_SPEED;

        }
    }

    //ボールを動かす
    ballX += ballDX;
    ballY += ballDY

        requestAnimationFrame(update);
}

//====================
//マウス操作
document.addEventListener("mousemove",function(event){
    const rect = canvas.getBoundingClientRect();

    //画面全体のマウス位置→canvas内の位置に変換
    const mouseX = event.clientX - rect.left;

    paddleX = mouseX - paddleWidth / 2;

    //画面外に出ないようにする 
    if (paddleX < 0) paddleX = 0;
    if (paddleX + paddleWidth > canvas.width){
        paddleX = canvas.width - paddleWidth;
    }
});

//====================
//ゲーム開始
update();

//====================
//クリックでリスタート
canvas.addEventListener("click",function(){

    //ゲームオーバー中だけリスタート
    if(isGameOver){

        //状態を初期化

        //スコアをリセット
        score = 0;

        //ライフをリセット
        life = 3;

        //ボール位置を初期化
        ballX = canvas.width / 2;
        ballY = canvas.height / 2;

        //速度も初期化する
        ballDX = INITIAL_SPEED;
        ballDY = -INITIAL_SPEED;

        //MISS表示をリセット
        showMiss = false;
        missTimer = 0;

        //ゲーム再開
        isGameOver = false;

        //アニメーション再スタート
        update();
    }
});

update();