function desenharJanela(j){
  const x=j.c.getContext('2d'),W=j.c.width,H=j.c.height;
  x.clearRect(0,0,W,H);
  x.beginPath();x.roundRect(0,0,W,H,40);x.fillStyle='#1c2033';x.fill();
  x.fillStyle='#eef1ff';x.textAlign='center';x.textBaseline='middle';
  x.font='bold 40px system-ui';
  x.fillText({clip:'Clipe',editor:'Editor',ajustes:'Ajustes',fotos:'Fotos e vídeos'}[j.tipo],W/2,50);
  j.botoes=[];
  botao(j,W-110,14,90,72,'✕','fechar','#2f323a');

  if(j.tipo==='ajustes'){
    x.fillStyle='#eef1ff';x.font='36px system-ui';
    x.fillText('Tempo do olhar: '+DWELL_TEMPO.toFixed(1).replace('.',',')+' s',W/2,140);
    botao(j,60,190,240,110,'−0,5 s','menos');
    botao(j,340,190,240,110,'+0,5 s','mais');
    botao(j,60,320,520,90,'Recalibrar frente','recalibrar','#2f323a');
  }
  if(j.tipo==='editor'){
    x.beginPath();x.roundRect(40,40,220,90,30);x.fillStyle='#22c55e';x.fill();
    x.fillStyle='#ffffff';x.font='bold 32px system-ui';x.textAlign='center';x.textBaseline='middle';
    x.fillText('Importar',150,85);
    j.botoes.push({x:40,y:40,w:220,h:90,id:'importar'});
    x.beginPath();x.roundRect(290,40,W-330,H-80,26);x.fillStyle='#4d4d4d';x.fill();
    x.fillStyle='#ffffff';x.font='bold 34px system-ui';x.textAlign='left';x.textBaseline='middle';
    x.fillText('Videos',316,82);
    if(!clips.length){
      x.fillStyle='#bdbdbd';x.font='28px system-ui';x.textAlign='center';
      x.fillText('Nenhum vídeo importado ainda',290+(W-330)/2,H/2);
    }
    clips.slice(0,6).forEach((c,i)=>{
      const col=i%2,row=Math.floor(i/2);
      const x0=316+col*290,y0=130+row*160,w0=262,h0=140;
      x.beginPath();x.roundRect(x0,y0,w0,h0,18);x.fillStyle='#2b2e38';x.fill();
      if(c.thumb&&c.thumb.complete&&c.thumb.naturalWidth){
        x.save();x.beginPath();x.roundRect(x0,y0,w0,h0,18);x.clip();x.drawImage(c.thumb,x0,y0,w0,h0);x.restore();
      }
      x.fillStyle='#ffffff';x.font='bold 24px system-ui';x.textAlign='right';x.textBaseline='bottom';
      x.fillText(c.erro?'erro '+c.codigo:fmtTempo(c.dur),x0+w0-10,y0+h0-8);
      j.botoes.push({x:x0,y:y0,w:w0,h:h0,id:'clip',i});
    });
    if(estado){x.fillStyle='#a3a7b0';x.font='24px system-ui';x.textAlign='left';x.textBaseline='middle';x.fillText(estado,40,H-40)}
  }
  if(j.tipo==='clip'){
    const c=clips[j.clipIdx];
    const CX=subMenu?330:116,CW=1184-CX,PX=CX+110,PW=1184-PX;
    const pv=previa&&c&&previa.clip===c?previa:null;
    sbtn(j,W-330,14,200,72,'Exportar','side-exportar',false,'#2874f0');
    sbtn(j,CX,110,90,90,'+','add-clip',false,'#2b2e38');
    sbtn(j,16,110,84,84,'T','side-texto',subMenu==='texto');
    sbtn(j,16,210,84,84,'♪','side-audio',subMenu==='audio');
    sbtn(j,16,310,84,84,'▣','side-clipe',subMenu==='clipe');
    sbtn(j,16,410,84,84,'···','side-mais',false,'#2b2e38');
    if(subMenu){
      const tx=ultimoTexto(c);
      const itens={
        clipe:[['Início −1s','sub-ini-menos'],['Início +1s','sub-ini-mais'],['Fim −1s','sub-fim-menos'],['Fim +1s','sub-fim-mais'],['Remover','sub-clipe-remover']],
        texto:[['+ Novo texto','sub-texto-novo'],['Fonte: '+(tx?FONTES[tx.f??0][0]:'—'),'sub-texto-fonte'],['Tamanho: '+(tx?TAMANHOS[tx.s??1]:'—'),'sub-texto-tamanho'],['Cor: '+(tx?NOMES_CORES[tx.c??0]:'—'),'sub-texto-cor']],
        audio:[['Volume: '+Math.round(VOLS[c?(c.vi??2):2]*100)+'%','sub-audio-volume'],['+ Adicionar trilha','sub-audio-add'],['Remover trilha','sub-audio-remover']]
      }[subMenu];
      itens.forEach(([r,id],k)=>sbtn(j,110,110+k*100,200,84,r,id,false));
    }
    pbtn(j,CX+10,150,70,70,'«','prev-back');
    pbtn(j,CX+10,250,70,90,'▶','prev-play');
    pbtn(j,CX+10,370,70,70,'»','prev-fwd');
    x.beginPath();x.roundRect(PX,110,PW,290,24);x.fillStyle='#000';x.fill();
    if(pv&&pv.v.readyState>=2&&pv.v.videoWidth){
      const vw=pv.v.videoWidth,vh=pv.v.videoHeight,s=Math.min(PW/vw,290/vh);
      x.save();x.beginPath();x.roundRect(PX,110,PW,290,24);x.clip();
      x.drawImage(pv.v,PX+(PW-vw*s)/2,110+(290-vh*s)/2,vw*s,vh*s);x.restore();
    }else if(c&&c.thumb&&c.thumb.complete&&c.thumb.naturalWidth){
      x.save();x.beginPath();x.roundRect(PX,110,PW,290,24);x.clip();
      const s=Math.max(PW/c.thumb.naturalWidth,290/c.thumb.naturalHeight);
      const dw=c.thumb.naturalWidth*s,dh=c.thumb.naturalHeight*s;
      x.drawImage(c.thumb,PX+(PW-dw)/2,110+(290-dh)/2,dw,dh);x.restore();
    }
    x.lineWidth=6;x.strokeStyle='#ffffff';x.beginPath();x.roundRect(PX+3,113,PW-6,284,22);x.stroke();
    if(c){
      x.textAlign='center';x.textBaseline='middle';x.lineWidth=8;x.strokeStyle='#000';
      c.textos.slice(0,3).forEach((tx,k)=>{
        const y=340-k*52;
        x.font='bold '+Math.round(TAMANHOS[tx.s??1]*.5)+'px '+FONTES[tx.f??0][1];
        x.fillStyle=CORES[tx.c??0];x.strokeText(tx.t,PX+PW/2,y);x.fillText(tx.t,PX+PW/2,y);
      });
    }
    if(pv){
      x.fillStyle='#ffffff';x.font='22px system-ui';x.textAlign='left';x.textBaseline='bottom';
      x.fillText(fmtTempo(pv.v.currentTime||0)+' / '+fmtTempo(c.fim||c.dur),PX+16,390);
    }
    x.beginPath();x.roundRect(CX,430,CW,260,22);x.fillStyle='#1d1f26';x.fill();
    ['▮','♪','T'].forEach((ic,k)=>{
      const ry=440+k*82;
      x.beginPath();x.roundRect(CX+10,ry,CW-20,74,14);x.fillStyle='#8f8f8f';x.fill();
      x.fillStyle='#000';x.font='bold 26px system-ui';x.textAlign='left';x.textBaseline='middle';
      x.fillText(ic,CX+24,ry+37);
    });
    const nv=Math.max(1,Math.floor((CW-80)/160));
    clips.slice(0,nv).forEach((cl,i)=>{
      const bx=CX+50+i*160,by=448,bw=150,bh=58;
      x.beginPath();x.roundRect(bx,by,bw,bh,12);x.fillStyle='#2b2e38';x.fill();
      if(cl.thumb&&cl.thumb.complete&&cl.thumb.naturalWidth){
        x.save();x.beginPath();x.roundRect(bx,by,bw,bh,12);x.clip();x.drawImage(cl.thumb,bx,by,bw,bh);x.restore();
      }
      if(i===j.clipIdx){x.beginPath();x.roundRect(bx-3,by-3,bw+6,bh+6,14);x.strokeStyle='#ffffff';x.lineWidth=5;x.stroke()}
      j.botoes.push({x:bx,y:by,w:bw,h:bh,id:'tl-clip',i});
    });
    if(trilha){
      x.fillStyle='#000';x.font='24px system-ui';x.textAlign='left';x.textBaseline='middle';
      x.fillText(trilha.nome.slice(0,30),CX+50,530);
    }
    if(c){
      c.textos.forEach((tx,k)=>{
        const bx=CX+50+k*160;
        if(bx+150<CX+CW-10){
          x.beginPath();x.roundRect(bx,612,150,58,12);x.fillStyle='#2b2e38';x.fill();
          x.fillStyle='#ffffff';x.font='22px system-ui';x.textAlign='center';x.textBaseline='middle';
          x.fillText(tx.t.slice(0,14),bx+75,641);
        }
      });
    }
    if(estado){x.fillStyle='#a3a7b0';x.font='22px system-ui';x.textAlign='left';x.textBaseline='middle';x.fillText(estado,CX,704)}
  }
  if(j.tipo==='fotos'){
    botao(j,40,110,300,90,'Escolher fotos','escolher','#2874f0');
    if(!j.imgs.length){
      x.fillStyle='#a3a7b0';x.font='32px system-ui';
      x.fillText('Nenhuma foto escolhida ainda.',W/2,300);
    }
    j.imgs.forEach((im,i)=>{
      const col=i%4,row=Math.floor(i/4);
      const x0=40+col*225,y0=230+row*200;
      if(im.complete&&im.naturalWidth){
        x.save();x.beginPath();x.roundRect(x0,y0,200,180,24);x.clip();
        const s=Math.max(200/im.naturalWidth,180/im.naturalHeight);
        const dw=im.naturalWidth*s,dh=im.naturalHeight*s;
        x.drawImage(im,x0+(200-dw)/2,y0+(180-dh)/2,dw,dh);
        x.restore();
      }
      j.botoes.push({x:x0,y:y0,w:200,h:180,id:'foto',i});
    });
  }
  j.tex.needsUpdate=true;
}

