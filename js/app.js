
function mount(id, chartConfig) {
  const el = document.getElementById(id);
  if (!el) return;
  const ctx = el.getContext('2d');
  new Chart(ctx, chartConfig);
}

// Dashboard Charts
mount('goalRing', {
  type: 'doughnut',
  data: { labels: ['Completed','Remaining'], datasets:[{ data:[8247, 1753], borderWidth:0 }] },
  options: { plugins:{legend:{display:false}, tooltip:{enabled:false}}, cutout:'70%' }
});
mount('weeklySteps', {
  type:'bar', data:{ labels:['Sep 21','Sep 22','Sep 23','Sep 24','Sep 25','Sep 26','Sep 27'], datasets:[{label:'Steps',data:[10671,9800,11500,8700,12800,12100,11300]}] },
  options:{ scales:{x:{grid:{display:false}},y:{beginAtZero:true}}, plugins:{legend:{display:false}} }
});
mount('hrToday', {
  type:'line', data:{ labels:['6AM','9AM','12PM','3PM','6PM','9PM'], datasets:[{label:'BPM',data:[68,72,78,75,73,71], tension:.35, pointRadius:0}] },
  options:{ scales:{x:{grid:{display:false}},y:{suggestedMin:60,suggestedMax:90}}, plugins:{legend:{display:false}} }
});
mount('stressCombo', {
  data:{ labels:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
    datasets:[
      {type:'bar',label:'Steps',data:[12000,9000,15000,10000,13000,14000,11000]},
      {type:'line',label:'HR',data:[70,68,73,69,71,74,72],yAxisID:'y1',tension:.3},
      {type:'line',label:'Stress %',data:[22,20,28,21,24,26,25],yAxisID:'y2',borderDash:[4,4],tension:.3}
    ]},
  options:{ scales:{x:{grid:{display:false}},y:{beginAtZero:true},y1:{position:'right',suggestedMin:60,suggestedMax:90,grid:{drawOnChartArea:false}},y2:{position:'right',min:0,max:100,display:false}} }
});

// Recovery Charts
mount('sleepDonut', {
  type:'doughnut', data:{ labels:['Deep Sleep','REM','Light','Awake'], datasets:[{data:[113,90,238,45],borderWidth:0}] },
  options:{ plugins:{legend:{position:'right'}}, cutout:'55%' }
});
mount('strainVsRecovery', {
  data:{ labels:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], datasets:[{type:'bar',label:'Strain',data:[14,20,12,9,18,24,8]},{type:'line',label:'Recovery %',data:[70,65,78,72,68,60,82],yAxisID:'y1',tension:.3}] },
  options:{ scales:{x:{grid:{display:false}},y:{beginAtZero:true},y1:{position:'right',min:0,max:100,grid:{drawOnChartArea:false}}} }
});
mount('recoveryTimeline', {
  type:'line', data:{ labels:['12AM','3AM','6AM','9AM','12PM','3PM','6PM','9PM'], datasets:[{label:'Recovery %',data:[100,98,88,84,80,76,72,70],tension:.3,pointRadius:0}] },
  options:{ scales:{x:{grid:{display:false}},y:{min:0,max:100}}, plugins:{legend:{display:false}} }
});
mount('hrvTrend', {
  type:'line', data:{ labels:['Tue','Wed','Thu','Fri','Sat','Sun','Mon'], datasets:[{label:'HRV',data:[40,42,41,39,38,43,45],tension:.35,pointRadius:3}] },
  options:{ scales:{x:{grid:{display:false}},y:{beginAtZero:false}}, plugins:{legend:{display:false}} }
});
