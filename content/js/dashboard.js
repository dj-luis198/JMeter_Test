/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 97.13855421686748, "KoPercent": 2.86144578313253};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.8037084398976982, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.39285714285714285, 500, 1500, "see books"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/a003b0a7-7d84-4e67-a019-40d51e1c05cf"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=a992fc26-d44e-444f-adf3-63b693a02ab9"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/f16f8f57-44d1-4eb4-81dd-6c9594cbd170"], "isController": false}, {"data": [0.7222222222222222, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=acb5958b-695f-45f2-8205-06008716f0fa"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=02aa4acb-042b-4966-a325-6a61bb674a0f"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.9230769230769231, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/3ade61fe-783c-4e0a-b313-fc25f7caffe3"], "isController": false}, {"data": [0.7333333333333333, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.9230769230769231, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.6111111111111112, 500, 1500, "deleteBooks"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=94b860f8-1069-4c40-9dbd-378a26f55f77"], "isController": false}, {"data": [0.9722222222222222, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=2425b243-39e1-4805-8d4c-0d7e058b6791"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/7370747b-549c-4dd0-bc51-a9dcdf0919c3"], "isController": false}, {"data": [0.8478260869565217, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.10869565217391304, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/e1339534-fd5d-4a47-89ed-62d7d360ceea"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=74adc929-a7e0-4afa-9857-d41e02dc2a4f"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/218370d0-ab75-4f66-a1eb-e4bb50eee8ed"], "isController": false}, {"data": [0.90625, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.1875, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=e3e39a64-cc19-4264-b4a4-2c5783cf99b7"], "isController": false}, {"data": [0.4074074074074074, 500, 1500, "register"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.9230769230769231, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [0.975, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.48214285714285715, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.4074074074074074, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=a003b0a7-7d84-4e67-a019-40d51e1c05cf"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [0.5555555555555556, 500, 1500, "deleteAccount"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=f16f8f57-44d1-4eb4-81dd-6c9594cbd170"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/a992fc26-d44e-444f-adf3-63b693a02ab9"], "isController": false}, {"data": [0.45652173913043476, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/e4935e1f-07ef-4aab-b025-80d1f476ea25"], "isController": false}, {"data": [0.9, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/60a4f692-4870-4447-9018-3bc98a07b7ef"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/b0a5afcf-e006-4d80-b42b-76ef51047a8f"], "isController": false}, {"data": [0.3620689655172414, 500, 1500, "addBook"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.7857142857142857, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.49107142857142855, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.9244186046511628, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/2425b243-39e1-4805-8d4c-0d7e058b6791"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/acb5958b-695f-45f2-8205-06008716f0fa"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/94b860f8-1069-4c40-9dbd-378a26f55f77"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/8453a687-b967-4f53-8565-f26bd73d29f5"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/02aa4acb-042b-4966-a325-6a61bb674a0f"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/e3e39a64-cc19-4264-b4a4-2c5783cf99b7"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=b0a5afcf-e006-4d80-b42b-76ef51047a8f"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=e4935e1f-07ef-4aab-b025-80d1f476ea25"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=e1339534-fd5d-4a47-89ed-62d7d360ceea"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/74adc929-a7e0-4afa-9857-d41e02dc2a4f"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.975, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=218370d0-ab75-4f66-a1eb-e4bb50eee8ed"], "isController": false}, {"data": [0.975, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1328, 38, 2.86144578313253, 287.2003012048194, 78, 3918, 91.0, 763.6000000000008, 924.3499999999992, 1328.5400000000027, 5.226679680889165, 728.4703023469878, 3.807629413700749], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 56, 0, 0.0, 1353.4642857142856, 965, 3735, 1294.0, 1669.9000000000012, 2031.25, 3735.0, 0.25601872594109737, 308.0766898593154, 1.2588420753060794], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/a003b0a7-7d84-4e67-a019-40d51e1c05cf", 3, 0, 0.0, 336.0, 178, 641, 189.0, 641.0, 641.0, 641.0, 0.044634222546233615, 0.02869550440390996, 0.028622857557317784], "isController": false}, {"data": ["deleteBook", 18, 5, 27.77777777777778, 372.1111111111111, 82, 789, 439.0, 583.8000000000003, 789.0, 789.0, 0.09658465913664047, 0.020514807970917284, 0.0643635724921525], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 18, 5, 27.77777777777778, 372.1111111111111, 82, 789, 439.0, 583.8000000000003, 789.0, 789.0, 0.09514647270882007, 0.020209333802898796, 0.06340517167330931], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 16, 0, 0.0, 100.93750000000001, 78, 248, 81.0, 243.1, 248.0, 248.0, 0.108535650569473, 0.04941869831837576, 0.06075982586811562], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 16, 0, 0.0, 92.87500000000001, 80, 251, 82.0, 141.1000000000001, 251.0, 251.0, 0.1085334418667752, 0.08065815357482024, 0.05447870031203365], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=a992fc26-d44e-444f-adf3-63b693a02ab9", 1, 0, 0.0, 815.0, 815, 815, 815.0, 815.0, 815.0, 815.0, 1.2269938650306749, 0.22167369631901843, 0.845954754601227], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 16, 0, 0.0, 200.18750000000003, 80, 798, 82.0, 683.9000000000001, 798.0, 798.0, 0.10853417809101948, 4.014678187682727, 0.06274632170887062], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 16, 0, 0.0, 185.5625, 78, 957, 81.0, 676.3000000000003, 957.0, 957.0, 0.10853417809101948, 12.233002212231801, 0.06264033130057862], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/f16f8f57-44d1-4eb4-81dd-6c9594cbd170", 3, 0, 0.0, 362.0, 188, 684, 214.0, 684.0, 684.0, 684.0, 0.024721267706607996, 0.0292197015112935, 0.01585315669987557], "isController": false}, {"data": ["goToProfile", 18, 5, 27.77777777777778, 171.55555555555554, 81, 290, 180.5, 273.8, 290.0, 290.0, 0.09674246618044618, 0.15071921977201025, 0.06251624971111625], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 13, 0, 0.0, 81.84615384615383, 81, 84, 82.0, 83.6, 84.0, 84.0, 0.06635395239869539, 0.04931187282754607, 0.03330657376262639], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 13, 0, 0.0, 119.0, 80, 249, 82.0, 246.2, 249.0, 249.0, 0.06635361371988567, 0.03308708592792977, 0.03698496197427522], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 6, 0, 0.0, 542.3333333333334, 393, 628, 563.5, 628.0, 628.0, 628.0, 0.044828642513990276, 13.181109350134113, 0.02556633518376008], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 6, 0, 0.0, 871.5, 574, 1276, 788.0, 1276.0, 1276.0, 1276.0, 0.04477578525533391, 40.28933028018447, 0.02549246367564421], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 6, 0, 0.0, 188.0, 81, 243, 239.5, 243.0, 243.0, 243.0, 0.044957627436141435, 0.07955392667410965, 0.024893530035441595], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 18, 0, 0.0, 91.55555555555556, 80, 249, 82.0, 108.60000000000022, 249.0, 249.0, 0.09695089437200058, 0.07205042052450433, 0.0486648044015706], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 18, 0, 0.0, 89.94444444444444, 79, 239, 81.0, 103.10000000000022, 239.0, 239.0, 0.09695820562680786, 0.0259438948649857, 0.05529647664653886], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 18, 0, 0.0, 108.00000000000001, 79, 245, 81.0, 245.0, 245.0, 245.0, 0.0968721072912406, 0.026110060168342195, 0.05695020370051449], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 18, 0, 0.0, 145.61111111111111, 80, 434, 81.0, 265.7000000000003, 434.0, 434.0, 0.09695820562680786, 0.02613326636035056, 0.05709550585250502], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=acb5958b-695f-45f2-8205-06008716f0fa", 1, 0, 0.0, 381.0, 381, 381, 381.0, 381.0, 381.0, 381.0, 2.6246719160104988, 0.47418389107611547, 1.8095882545931758], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=02aa4acb-042b-4966-a325-6a61bb674a0f", 1, 0, 0.0, 185.0, 185, 185, 185.0, 185.0, 185.0, 185.0, 5.405405405405405, 0.9765625, 3.7267736486486487], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 6, 0, 0.0, 109.5, 80, 245, 82.5, 245.0, 245.0, 245.0, 0.04501226584244206, 0.03345149834579923, 0.0252754422455119], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 15, 0, 0.0, 547.8000000000001, 80, 1036, 564.0, 944.2, 1036.0, 1036.0, 0.1280300443837487, 76.8126086921731, 0.0679326081853875], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 13, 0, 0.0, 184.6153846153846, 79, 717, 81.0, 683.8, 717.0, 717.0, 0.06635429108096244, 9.200626585484743, 0.038131785364285055], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/3ade61fe-783c-4e0a-b313-fc25f7caffe3", 1, 0, 0.0, 285.0, 285, 285, 285.0, 285.0, 285.0, 285.0, 3.5087719298245617, 1.1204769736842106, 2.0936129385964914], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 15, 0, 0.0, 492.4666666666666, 79, 1025, 638.0, 839.6000000000001, 1025.0, 1025.0, 0.1282051282051282, 25.142561431623932, 0.0681507077991453], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 13, 0, 0.0, 208.07692307692307, 79, 867, 81.0, 774.9999999999999, 867.0, 867.0, 0.06635429108096244, 3.016727661572699, 0.03819658447666881], "isController": false}, {"data": ["deleteBooks", 18, 5, 27.77777777777778, 385.00000000000006, 81, 1021, 390.5, 850.9000000000003, 1021.0, 1021.0, 0.0955033824114604, 0.02028514226024672, 0.06395389806340364], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=94b860f8-1069-4c40-9dbd-378a26f55f77", 1, 0, 0.0, 426.0, 426, 426, 426.0, 426.0, 426.0, 426.0, 2.347417840375587, 0.42409404342723006, 1.6184345657276995], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 18, 0, 0.0, 247.66666666666666, 162, 516, 165.5, 498.90000000000003, 516.0, 516.0, 0.096823125665659, 0.15005693401503986, 0.21775747891407485], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=2425b243-39e1-4805-8d4c-0d7e058b6791", 1, 0, 0.0, 832.0, 832, 832, 832.0, 832.0, 832.0, 832.0, 1.201923076923077, 0.2171443058894231, 0.8286696213942308], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/7370747b-549c-4dd0-bc51-a9dcdf0919c3", 1, 0, 0.0, 1091.0, 1091, 1091, 1091.0, 1091.0, 1091.0, 1091.0, 0.9165902841429882, 0.2927002176901925, 0.5469108043079743], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 23, 0, 0.0, 410.9565217391305, 91, 786, 396.0, 756.2, 780.5999999999999, 786.0, 0.09837972864304412, 0.060430516910619875, 0.04448224058762639], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 15, 0, 0.0, 102.8, 79, 247, 81.0, 243.4, 247.0, 247.0, 0.12820403244416714, 0.09527662958008906, 0.06435241472295108], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 15, 0, 0.0, 157.13333333333333, 80, 250, 86.0, 247.6, 250.0, 250.0, 0.1280202101238382, 0.16244231089281294, 0.065843727863172], "isController": false}, {"data": ["login", 23, 0, 0.0, 1981.6956521739132, 1055, 3055, 1875.0, 2968.4, 3054.4, 3055.0, 0.09458948164964057, 29.649882688479824, 0.1836325946614519], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 13, 0, 0.0, 84.3076923076923, 81, 91, 83.0, 91.0, 91.0, 91.0, 0.06741130228265041, 0.05457418905499725, 0.023962611358285885], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e1339534-fd5d-4a47-89ed-62d7d360ceea", 3, 0, 0.0, 458.33333333333337, 203, 854, 318.0, 854.0, 854.0, 854.0, 0.051341730558598024, 0.0336094466644989, 0.032924221744934284], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=74adc929-a7e0-4afa-9857-d41e02dc2a4f", 1, 0, 0.0, 400.0, 400, 400, 400.0, 400.0, 400.0, 400.0, 2.5, 0.45166015625, 1.7236328125], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 15, 0, 0.0, 698.9333333333334, 162, 1117, 796.0, 1111.6, 1117.0, 1117.0, 0.12793067862960655, 102.09913421580626, 0.26589758562826754], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/218370d0-ab75-4f66-a1eb-e4bb50eee8ed", 3, 0, 0.0, 271.0, 179, 432, 202.0, 432.0, 432.0, 432.0, 0.01961694642611931, 0.027043544308142993, 0.012579877753728855], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 16, 0, 0.0, 334.8125, 161, 1041, 242.5, 928.3000000000001, 1041.0, 1041.0, 0.10847384085531624, 16.368652267611743, 0.24049095429861492], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 16, 10, 62.5, 418.87500000000006, 80, 1362, 82.0, 1292.7, 1362.0, 1362.0, 0.11600339309924815, 52.06204527576182, 0.14613000672457171], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=e3e39a64-cc19-4264-b4a4-2c5783cf99b7", 1, 0, 0.0, 199.0, 199, 199, 199.0, 199.0, 199.0, 199.0, 5.025125628140704, 0.9078596105527638, 3.4645885678391957], "isController": false}, {"data": ["register", 27, 6, 22.22222222222222, 823.0, 109, 3918, 638.0, 1473.0, 2955.9999999999945, 3918.0, 0.10544980198870516, 0.033364976410488745, 0.04757598488162283], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 17, 0, 0.0, 84.52941176470587, 81, 99, 83.0, 89.39999999999999, 99.0, 99.0, 0.08715356458079135, 0.0676631678141886, 0.030980368659578178], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 13, 0, 0.0, 317.53846153846155, 164, 949, 167.0, 858.1999999999999, 949.0, 949.0, 0.06632585381781819, 12.294482526007387, 0.14655761644013837], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 20, 0, 0.0, 285.20000000000005, 161, 940, 172.5, 487.9, 917.3999999999996, 940.0, 0.10176615156032952, 6.237216621020307, 0.22757256880663923], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 10, 0, 0.0, 81.5, 80, 83, 82.0, 82.9, 83.0, 83.0, 0.05549358771593942, 0.04124084008967764, 0.027855179771477407], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 10, 0, 0.0, 80.6, 78, 82, 81.0, 82.0, 82.0, 82.0, 0.055494203630430804, 0.014849034955798866, 0.031649038007980065], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 10, 0, 0.0, 97.89999999999999, 80, 242, 81.5, 226.50000000000006, 242.0, 242.0, 0.055494819558594206, 0.014957588084152344, 0.032624884154564174], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 10, 0, 0.0, 97.5, 80, 242, 81.5, 226.10000000000005, 242.0, 242.0, 0.055495127527803056, 0.014957671091478168, 0.032679259667251215], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 5, 5, 100.0, 82.0, 81, 83, 82.0, 83.0, 83.0, 83.0, 0.13932233615693268, 0.04108920460878288, 0.08612406131576014], "isController": false}, {"data": ["https://demoqa.com/books", 56, 0, 0.0, 914.7321428571427, 629, 3060, 791.0, 1202.8, 1522.0999999999997, 3060.0, 0.244109762210937, 292.04014188879927, 0.4820214249907369], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 27, 6, 22.22222222222222, 823.0, 109, 3918, 638.0, 1473.0, 2955.9999999999945, 3918.0, 0.10626532483735501, 0.03362301293681936, 0.04794392585435354], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=a003b0a7-7d84-4e67-a019-40d51e1c05cf", 1, 0, 0.0, 496.0, 496, 496, 496.0, 496.0, 496.0, 496.0, 2.0161290322580645, 0.3642420614919355, 1.3900264616935485], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 5, 0, 0.0, 154.2, 81, 244, 126.0, 244.0, 244.0, 244.0, 0.04083032549935488, 0.011005048669747995, 0.024043638941514643], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 5, 0, 0.0, 155.6, 80, 240, 138.0, 240.0, 240.0, 240.0, 0.04083032549935488, 0.011005048669747995, 0.024003765576769177], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 17, 0, 0.0, 99.6470588235294, 79, 242, 81.0, 241.2, 242.0, 242.0, 0.08525619486557104, 0.022979208772360944, 0.05012131768464235], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 17, 0, 0.0, 118.76470588235296, 78, 244, 81.0, 243.2, 244.0, 244.0, 0.08525662243352491, 0.02297932401528601, 0.05020482746817922], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 17, 0, 0.0, 95.4705882352941, 80, 279, 81.0, 157.3999999999999, 279.0, 279.0, 0.08525491218744044, 0.06335838688929901, 0.04279396959408632], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 5, 0, 0.0, 88.8, 80, 121, 81.0, 121.0, 121.0, 121.0, 0.04083032549935488, 0.010925301940257068, 0.023286045011350832], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 17, 0, 0.0, 120.23529411764706, 79, 253, 81.0, 245.79999999999998, 253.0, 253.0, 0.08525747758229854, 0.022813035993700978, 0.04862340518365464], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 5, 0, 0.0, 189.0, 82, 448, 82.0, 448.0, 448.0, 448.0, 0.04082999207898154, 0.03034338278525874, 0.02049474211777003], "isController": false}, {"data": ["deleteAccount", 18, 5, 27.77777777777778, 440.88888888888897, 80, 932, 426.0, 888.8000000000001, 932.0, 932.0, 0.09576505639497765, 0.019613340271866352, 0.06515785439721217], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 5, 0, 0.0, 119.2, 82, 248, 83.0, 248.0, 248.0, 248.0, 0.042550294448037575, 0.03349173566906083, 0.01512529997957586], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=f16f8f57-44d1-4eb4-81dd-6c9594cbd170", 1, 0, 0.0, 402.0, 402, 402, 402.0, 402.0, 402.0, 402.0, 2.487562189054726, 0.4494130907960199, 1.7150575248756217], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/a992fc26-d44e-444f-adf3-63b693a02ab9", 3, 0, 0.0, 311.6666666666667, 176, 419, 340.0, 419.0, 419.0, 419.0, 0.02468648168263059, 0.024758805359435174, 0.01583084925611402], "isController": false}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 23, 0, 0.0, 1036.913043478261, 744, 1972, 961.0, 1471.6000000000004, 1897.999999999999, 1972.0, 0.0956901967473654, 0.04952715261338248, 0.044013752605477637], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e4935e1f-07ef-4aab-b025-80d1f476ea25", 3, 0, 0.0, 548.3333333333334, 272, 884, 489.0, 884.0, 884.0, 884.0, 0.06575630712579181, 0.0297530165705894, 0.042167944348245404], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 5, 0, 0.0, 346.6, 164, 688, 221.0, 688.0, 688.0, 688.0, 0.040802670126733095, 0.06323616942492717, 0.09176616142760383], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/60a4f692-4870-4447-9018-3bc98a07b7ef", 1, 0, 0.0, 343.0, 343, 343, 343.0, 343.0, 343.0, 343.0, 2.9154518950437316, 0.9310085641399416, 1.7395909256559765], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/b0a5afcf-e006-4d80-b42b-76ef51047a8f", 3, 0, 0.0, 471.6666666666667, 172, 823, 420.0, 823.0, 823.0, 823.0, 0.02140273526956745, 0.025297308516861787, 0.013725061354507772], "isController": false}, {"data": ["addBook", 58, 12, 20.689655172413794, 815.9655172413793, 411, 2167, 681.0, 1451.7, 1621.1, 2167.0, 0.2759985914554643, 86.48249405324157, 1.002521015151371], "isController": true}, {"data": ["https://demoqa.com/books-0", 56, 0, 0.0, 141.76785714285714, 80, 393, 82.0, 329.3, 335.6, 393.0, 0.24486654773148636, 0.18197601838248154, 0.11836810656941966], "isController": false}, {"data": ["https://demoqa.com/books-3", 56, 0, 0.0, 542.0892857142857, 392, 1106, 476.5, 742.9000000000003, 870.45, 1106.0, 0.24474454787815217, 71.963023359993, 0.12308929898168786], "isController": false}, {"data": ["https://demoqa.com/books-1", 56, 0, 0.0, 114.14285714285712, 79, 261, 83.0, 242.3, 244.15, 261.0, 0.24516671336508825, 0.43383016075931635, 0.11923146802325582], "isController": false}, {"data": ["https://demoqa.com/books-2", 56, 0, 0.0, 752.232142857143, 547, 2978, 639.5, 1002.0000000000007, 1359.3, 2978.0, 0.2444966425371766, 219.99850873420596, 0.12272585377354371], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 20, 0, 0.0, 84.4, 81, 99, 83.0, 90.7, 98.6, 99.0, 0.10261093524736932, 0.07665758346116945, 0.03647498088871331], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 172, 12, 6.976744186046512, 137.25581395348834, 81, 1055, 84.0, 241.70000000000002, 296.04999999999995, 952.8000000000014, 0.7433305530465748, 1.6283483638084455, 0.35599915294890466], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/2425b243-39e1-4805-8d4c-0d7e058b6791", 3, 0, 0.0, 296.6666666666667, 200, 400, 290.0, 400.0, 400.0, 400.0, 0.018008283810552854, 0.02482587302659223, 0.01154828095924125], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 10, 0, 0.0, 103.2, 82, 248, 84.0, 234.90000000000003, 248.0, 248.0, 0.057287220939624996, 0.04436402949719006, 0.020363816818382324], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/acb5958b-695f-45f2-8205-06008716f0fa", 3, 0, 0.0, 330.0, 204, 442, 344.0, 442.0, 442.0, 442.0, 0.03612151276895476, 0.029360487429713557, 0.023163860727487266], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/94b860f8-1069-4c40-9dbd-378a26f55f77", 3, 0, 0.0, 524.6666666666666, 246, 843, 485.0, 843.0, 843.0, 843.0, 0.03442656813017833, 0.028700013340295153, 0.022076933338688577], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8453a687-b967-4f53-8565-f26bd73d29f5", 1, 0, 0.0, 177.0, 177, 177, 177.0, 177.0, 177.0, 177.0, 5.649717514124294, 1.804157838983051, 3.3710716807909606], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/02aa4acb-042b-4966-a325-6a61bb674a0f", 3, 0, 0.0, 303.6666666666667, 184, 526, 201.0, 526.0, 526.0, 526.0, 0.07826767545003914, 0.035414084920427864, 0.05019118510305244], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 16, 0, 0.0, 94.125, 81, 244, 84.0, 136.9000000000001, 244.0, 244.0, 0.10119153026891649, 0.0821192984897164, 0.0359704267752789], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e3e39a64-cc19-4264-b4a4-2c5783cf99b7", 3, 0, 0.0, 255.0, 172, 411, 182.0, 411.0, 411.0, 411.0, 0.07140137090632141, 0.03230726092440975, 0.04578798850437928], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=b0a5afcf-e006-4d80-b42b-76ef51047a8f", 1, 0, 0.0, 703.0, 703, 703, 703.0, 703.0, 703.0, 703.0, 1.4224751066856332, 0.2569901315789474, 0.9807299075391182], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 10, 0, 0.0, 180.70000000000002, 161, 325, 164.0, 309.50000000000006, 325.0, 325.0, 0.05546834698779142, 0.08596510416955565, 0.12474961241492544], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 17, 0, 0.0, 244.88235294117646, 162, 522, 166.0, 401.1999999999999, 522.0, 522.0, 0.08521986725752441, 0.1320741497438391, 0.19166147880281126], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=e4935e1f-07ef-4aab-b025-80d1f476ea25", 1, 0, 0.0, 258.0, 258, 258, 258.0, 258.0, 258.0, 258.0, 3.875968992248062, 0.7002483042635659, 2.672298934108527], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=e1339534-fd5d-4a47-89ed-62d7d360ceea", 1, 0, 0.0, 1021.0, 1021, 1021, 1021.0, 1021.0, 1021.0, 1021.0, 0.9794319294809011, 0.17694815132223313, 0.675272404505387], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 18, 0, 0.0, 101.5, 82, 246, 83.5, 242.4, 246.0, 246.0, 0.10137304152915602, 0.08404854712720064, 0.03603494835606717], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 15, 0, 0.0, 84.73333333333333, 82, 94, 84.0, 91.0, 94.0, 94.0, 0.12149290481435883, 0.09432310481192899, 0.04318693100822912], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/74adc929-a7e0-4afa-9857-d41e02dc2a4f", 3, 0, 0.0, 432.33333333333337, 182, 932, 183.0, 932.0, 932.0, 932.0, 0.057374541003671974, 0.036886301589274785, 0.03679291854727662], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 20, 0, 0.0, 106.95, 79, 247, 81.5, 246.3, 247.0, 247.0, 0.10189057970645324, 0.07572141714512785, 0.05114429489171579], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 20, 0, 0.0, 114.19999999999999, 79, 246, 81.0, 243.60000000000002, 245.9, 246.0, 0.10181433138528578, 0.034889305549899205, 0.057638445218798996], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 20, 0, 0.0, 152.6, 79, 859, 81.5, 314.9000000000002, 832.1999999999996, 859.0, 0.10189732825205323, 4.610461042422405, 0.05946664390959669], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=218370d0-ab75-4f66-a1eb-e4bb50eee8ed", 1, 0, 0.0, 402.0, 402, 402, 402.0, 402.0, 402.0, 402.0, 2.487562189054726, 0.4494130907960199, 1.7150575248756217], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 20, 0, 0.0, 152.85000000000002, 79, 641, 82.0, 242.9, 621.0999999999997, 641.0, 0.10181536801164767, 1.5229252414296914, 0.059518241495871385], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 6, 15.789473684210526, 0.45180722891566266], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 5, 13.157894736842104, 0.37650602409638556], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 5, 13.157894736842104, 0.37650602409638556], "isController": false}, {"data": ["401/Unauthorized", 22, 57.89473684210526, 1.6566265060240963], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1328, 38, "401/Unauthorized", 22, "406/Not Acceptable", 6, "Test failed: code expected to contain /200/", 5, "Test failed: code expected to contain /204/", 5, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 18, 5, "401/Unauthorized", 5, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 16, 10, "Test failed: code expected to contain /200/", 5, "Test failed: code expected to contain /204/", 5, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 5, 5, "401/Unauthorized", 5, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 27, 6, "406/Not Acceptable", 6, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 172, 12, "401/Unauthorized", 12, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
