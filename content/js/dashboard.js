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

    var data = {"OkPercent": 96.4968152866242, "KoPercent": 3.5031847133757963};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7303788903924222, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.0, 500, 1500, "see books"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/88aa228c-ae2c-4e56-a3de-a229c5c2cb86"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/3f4b39e2-82e3-4331-bb49-41ba6189ac06"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=e97fee8e-1365-410a-b0cb-e5ccf36b61db"], "isController": false}, {"data": [0.5294117647058824, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.5294117647058824, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=e9fe97c2-21b7-4eba-8649-3a6a68e5a141"], "isController": false}, {"data": [0.5882352941176471, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/15b8b606-8837-4f5d-adca-1d33d687af62"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/9ea7c202-c548-4f9e-86a2-1d64a701b255"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=6c71b486-5b33-4584-9f19-2bb8cdf9ef9f"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.7222222222222222, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.7222222222222222, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.47058823529411764, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.7272727272727273, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.7608695652173914, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/e368a8f9-adee-4f82-b10f-ef924a192b74"], "isController": false}, {"data": [0.0, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=15b8b606-8837-4f5d-adca-1d33d687af62"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=5ab20123-c58e-48b3-ada4-b7b80cae3612"], "isController": false}, {"data": [0.5833333333333334, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/4cb979f7-91db-4fe7-bf3c-71e95c835964"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/195b467a-f9ee-4014-93c9-f23f420e8aeb"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/8ea5b1ce-f005-4a66-98a3-6f8a9b2fabf8"], "isController": false}, {"data": [0.7, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.16666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/71945e0c-347b-44af-9b18-8dc12943f957"], "isController": false}, {"data": [0.3125, 500, 1500, "register"], "isController": true}, {"data": [0.7941176470588235, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=9ea7c202-c548-4f9e-86a2-1d64a701b255"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/e97fee8e-1365-410a-b0cb-e5ccf36b61db"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/6c71b486-5b33-4584-9f19-2bb8cdf9ef9f"], "isController": false}, {"data": [0.7, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.35294117647058826, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.3125, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=b2e23052-39ad-4c78-94a0-42ce01e9cd2e"], "isController": false}, {"data": [0.9722222222222222, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/e9fe97c2-21b7-4eba-8649-3a6a68e5a141"], "isController": false}, {"data": [0.9722222222222222, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/dd15196b-b196-409f-bd2e-07fff7c8fa2e"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [0.4375, 500, 1500, "deleteAccount"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=3f4b39e2-82e3-4331-bb49-41ba6189ac06"], "isController": false}, {"data": [0.391304347826087, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [0.7857142857142857, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.24561403508771928, 500, 1500, "addBook"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/2fbc8786-4e7e-42d6-b63a-a110e3be9b83"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=e368a8f9-adee-4f82-b10f-ef924a192b74"], "isController": false}, {"data": [0.9019607843137255, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [0.9901960784313726, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.49019607843137253, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.896969696969697, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=195b467a-f9ee-4014-93c9-f23f420e8aeb"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=2fbc8786-4e7e-42d6-b63a-a110e3be9b83"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/5ab20123-c58e-48b3-ada4-b7b80cae3612"], "isController": false}, {"data": [0.7857142857142857, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, "https://demoqa.com/Account/v1/User/b2e23052-39ad-4c78-94a0-42ce01e9cd2e"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.9333333333333333, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.9333333333333333, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1256, 44, 3.5031847133757963, 422.60668789808926, 134, 2452, 148.0, 1094.0, 1262.5999999999995, 1832.7200000000003, 4.939436841277332, 680.6750770558046, 3.5992711037045777], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 51, 0, 0.0, 2114.843137254902, 1646, 3007, 2204.0, 2410.2000000000003, 2516.6, 3007.0, 0.24215144436214459, 291.3895121345769, 1.190656760120506], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/88aa228c-ae2c-4e56-a3de-a229c5c2cb86", 1, 0, 0.0, 318.0, 318, 318, 318.0, 318.0, 318.0, 318.0, 3.1446540880503147, 1.0042010613207546, 1.876351218553459], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/3f4b39e2-82e3-4331-bb49-41ba6189ac06", 3, 0, 0.0, 354.3333333333333, 232, 591, 240.0, 591.0, 591.0, 591.0, 0.022508328081390114, 0.02660408179151286, 0.01443405153656853], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=e97fee8e-1365-410a-b0cb-e5ccf36b61db", 1, 0, 0.0, 1586.0, 1586, 1586, 1586.0, 1586.0, 1586.0, 1586.0, 0.6305170239596469, 0.11391176702395964, 0.43471193253467844], "isController": false}, {"data": ["deleteBook", 17, 6, 35.294117647058826, 411.29411764705884, 137, 1053, 480.0, 753.7999999999997, 1053.0, 1053.0, 0.09649715333397665, 0.021324939618325378, 0.0639581890606286], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 17, 6, 35.294117647058826, 411.29411764705884, 137, 1053, 480.0, 753.7999999999997, 1053.0, 1053.0, 0.09846168103048837, 0.02175908128011769, 0.06526027548999165], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 15, 0, 0.0, 209.73333333333338, 135, 417, 138.0, 412.2, 417.0, 417.0, 0.09632983334938831, 0.03542128247118132, 0.05439876135889285], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 15, 0, 0.0, 177.73333333333332, 136, 417, 140.0, 415.2, 417.0, 417.0, 0.09649529102979774, 0.0717118324938243, 0.048436112880191444], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 15, 0, 0.0, 302.9333333333334, 135, 940, 141.0, 630.4000000000002, 940.0, 940.0, 0.09649467027771166, 1.9157835729081563, 0.05626971104670985], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 15, 0, 0.0, 248.26666666666665, 135, 985, 138.0, 643.0000000000002, 985.0, 985.0, 0.09632983334938831, 5.8027498655396075, 0.05607951626368686], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=e9fe97c2-21b7-4eba-8649-3a6a68e5a141", 1, 0, 0.0, 551.0, 551, 551, 551.0, 551.0, 551.0, 551.0, 1.8148820326678765, 0.32788396098003625, 1.2512760889292196], "isController": false}, {"data": ["goToProfile", 17, 6, 35.294117647058826, 296.47058823529414, 136, 1568, 234.0, 698.3999999999992, 1568.0, 1568.0, 0.09646429969755606, 0.13849010673491044, 0.062329414234726016], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/15b8b606-8837-4f5d-adca-1d33d687af62", 3, 0, 0.0, 348.6666666666667, 230, 451, 365.0, 451.0, 451.0, 451.0, 0.052599281143157706, 0.033816269615148595, 0.03373065880599632], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 17, 0, 0.0, 172.29411764705884, 136, 422, 140.0, 407.59999999999997, 422.0, 422.0, 0.08495242664108099, 0.06313359050181898, 0.04264213602882386], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 17, 0, 0.0, 187.17647058823528, 134, 416, 138.0, 411.2, 416.0, 416.0, 0.08495454931611589, 0.02273197901622632, 0.048450641406847336], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 7, 0, 0.0, 831.2857142857143, 701, 1085, 706.0, 1085.0, 1085.0, 1085.0, 0.06184291898577613, 18.183871559987633, 0.03526978973407545], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/9ea7c202-c548-4f9e-86a2-1d64a701b255", 3, 0, 0.0, 1140.3333333333333, 234, 1970, 1217.0, 1970.0, 1970.0, 1970.0, 0.033073887063700305, 0.027572338792362136, 0.021209491378740106], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 7, 0, 0.0, 1112.5714285714287, 938, 1240, 1213.0, 1240.0, 1240.0, 1240.0, 0.061550365785030946, 55.38312732737321, 0.03504283520768852], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 7, 0, 0.0, 214.85714285714286, 136, 406, 140.0, 406.0, 406.0, 406.0, 0.06200451747198724, 0.10971893130785243, 0.034332579498649186], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=6c71b486-5b33-4584-9f19-2bb8cdf9ef9f", 1, 0, 0.0, 1369.0, 1369, 1369, 1369.0, 1369.0, 1369.0, 1369.0, 0.7304601899196493, 0.1319679054054054, 0.5036180606281958], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 11, 0, 0.0, 188.54545454545456, 135, 413, 141.0, 410.8, 413.0, 413.0, 0.05196719452738199, 0.038620151401696966, 0.026085095690502286], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 11, 0, 0.0, 286.45454545454544, 135, 422, 400.0, 420.2, 422.0, 422.0, 0.051966949020423016, 0.013905218780855376, 0.029637400613209998], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 11, 0, 0.0, 212.9090909090909, 134, 415, 139.0, 414.6, 415.0, 415.0, 0.05196817657841526, 0.014007047593400986, 0.030551603808794903], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 11, 0, 0.0, 188.54545454545456, 134, 423, 139.0, 419.40000000000003, 423.0, 423.0, 0.051967685548259084, 0.014006915245429206, 0.030602064829687723], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 7, 0, 0.0, 179.42857142857142, 138, 407, 142.0, 407.0, 407.0, 407.0, 0.062150955792913014, 0.046188356795319144, 0.03489921834074705], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 17, 0, 0.0, 188.52941176470588, 135, 425, 141.0, 416.2, 425.0, 425.0, 0.08483795949736003, 0.022866481270772822, 0.04987544103262768], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 18, 0, 0.0, 752.7222222222222, 136, 1376, 943.5, 1283.3000000000002, 1376.0, 1376.0, 0.09640774047036266, 48.20480125611252, 0.05207440669069719], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 17, 0, 0.0, 203.11764705882356, 135, 425, 139.0, 415.4, 425.0, 425.0, 0.08495370023337281, 0.022897677016026265, 0.05002644652414434], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 18, 0, 0.0, 618.4444444444445, 137, 1080, 785.5, 1080.0, 1080.0, 1080.0, 0.09641187151511256, 15.760600117033299, 0.05217079028275459], "isController": false}, {"data": ["deleteBooks", 17, 6, 35.294117647058826, 507.5882352941176, 139, 1586, 451.0, 1412.3999999999999, 1586.0, 1586.0, 0.09864393600909845, 0.021799357871495964, 0.06552840510163227], "isController": true}, {"data": ["https://demoqa.com/books?book=9781491950296", 11, 0, 0.0, 479.6363636363636, 277, 826, 553.0, 823.8, 826.0, 826.0, 0.051932600926288756, 0.08048538834962916, 0.11679763665355762], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 23, 0, 0.0, 541.7826086956521, 171, 1835, 427.0, 1403.8000000000013, 1822.6, 1835.0, 0.10240655401945725, 0.0629040258576549, 0.04630296338965694], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 18, 0, 0.0, 170.88888888888889, 136, 422, 142.0, 405.8, 422.0, 422.0, 0.09654891275196585, 0.07175168223070899, 0.048463028471201604], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 18, 0, 0.0, 278.27777777777777, 134, 425, 281.5, 424.1, 425.0, 425.0, 0.09655202008282018, 0.1063999908811981, 0.05055990114145944], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e368a8f9-adee-4f82-b10f-ef924a192b74", 3, 0, 0.0, 331.0, 237, 518, 238.0, 518.0, 518.0, 518.0, 0.08095854922279792, 0.03663163522776339, 0.05191677798467185], "isController": false}, {"data": ["login", 23, 0, 0.0, 2543.0869565217395, 1515, 5564, 2299.0, 3798.8, 5230.399999999995, 5564.0, 0.10276022911063255, 37.55473186421576, 0.2069035676229325], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 17, 0, 0.0, 142.8235294117647, 139, 147, 142.0, 147.0, 147.0, 147.0, 0.08667941363926067, 0.07017307998725303, 0.030811822817080944], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=15b8b606-8837-4f5d-adca-1d33d687af62", 1, 0, 0.0, 467.0, 467, 467, 467.0, 467.0, 467.0, 467.0, 2.1413276231263385, 0.3868609475374732, 1.476345021413276], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=5ab20123-c58e-48b3-ada4-b7b80cae3612", 1, 0, 0.0, 235.0, 235, 235, 235.0, 235.0, 235.0, 235.0, 4.25531914893617, 0.7687832446808511, 2.9338430851063833], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 18, 0, 0.0, 934.0, 283, 1521, 1101.0, 1421.1000000000001, 1521.0, 1521.0, 0.09633447329126728, 64.09386724039197, 0.20296511153391242], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/4cb979f7-91db-4fe7-bf3c-71e95c835964", 1, 0, 0.0, 231.0, 231, 231, 231.0, 231.0, 231.0, 231.0, 4.329004329004329, 1.3824066558441557, 2.58302895021645], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/195b467a-f9ee-4014-93c9-f23f420e8aeb", 3, 0, 0.0, 337.3333333333333, 236, 539, 237.0, 539.0, 539.0, 539.0, 0.018056082191286134, 0.024891766953156504, 0.011578932915635965], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8ea5b1ce-f005-4a66-98a3-6f8a9b2fabf8", 1, 0, 0.0, 321.0, 321, 321, 321.0, 321.0, 321.0, 321.0, 3.115264797507788, 0.9948160046728972, 1.8588152258566977], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 15, 0, 0.0, 521.4666666666667, 274, 1127, 550.0, 956.0000000000001, 1127.0, 1127.0, 0.09624330307016137, 7.815244437939111, 0.2148117942157775], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 18, 11, 61.111111111111114, 587.2777777777776, 136, 1620, 142.0, 1407.6000000000004, 1620.0, 1620.0, 0.12859439185568852, 59.84909414627612, 0.1647127277192356], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/71945e0c-347b-44af-9b18-8dc12943f957", 1, 0, 0.0, 261.0, 261, 261, 261.0, 261.0, 261.0, 261.0, 3.8314176245210727, 1.2235093390804597, 2.286129070881226], "isController": false}, {"data": ["register", 24, 7, 29.166666666666668, 830.4583333333333, 272, 2402, 622.5, 1679.5, 2276.75, 2402.0, 0.10404248401430584, 0.03266568223691341, 0.04694104259239189], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818", 17, 0, 0.0, 427.70588235294105, 277, 849, 287.0, 833.8, 849.0, 849.0, 0.08477788194929285, 0.1313891588413357, 0.1906674434855678], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 18, 0, 0.0, 173.22222222222223, 140, 413, 143.5, 408.5, 413.0, 413.0, 0.10438534429766061, 0.08104135616859394, 0.03710572785580905], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=9ea7c202-c548-4f9e-86a2-1d64a701b255", 1, 0, 0.0, 957.0, 957, 957, 957.0, 957.0, 957.0, 957.0, 1.0449320794148382, 0.18878167450365727, 0.7204316875653083], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e97fee8e-1365-410a-b0cb-e5ccf36b61db", 3, 0, 0.0, 498.3333333333333, 447, 567, 481.0, 567.0, 567.0, 567.0, 0.03735524841240194, 0.024015825395343044, 0.023955025837380153], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/6c71b486-5b33-4584-9f19-2bb8cdf9ef9f", 3, 0, 0.0, 399.0, 235, 703, 259.0, 703.0, 703.0, 703.0, 0.11402508551881414, 0.05292961326491828, 0.07312155549220829], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 15, 0, 0.0, 554.5999999999999, 276, 1652, 551.0, 1471.4, 1652.0, 1652.0, 0.08664510166358595, 13.937400493516058, 0.1919110028448475], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 7, 0, 0.0, 177.85714285714286, 137, 407, 140.0, 407.0, 407.0, 407.0, 0.045205620996073566, 0.03359519294727733, 0.02269110272654474], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 7, 0, 0.0, 218.0, 137, 423, 140.0, 423.0, 423.0, 423.0, 0.04520620487452049, 0.012096191538690054, 0.025781663717499965], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 7, 0, 0.0, 177.85714285714286, 135, 414, 138.0, 414.0, 414.0, 414.0, 0.04520532906250606, 0.012184248848878585, 0.02657578915588735], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 7, 0, 0.0, 217.0, 135, 415, 139.0, 415.0, 415.0, 415.0, 0.04512519017044429, 0.012162648913127563, 0.026572743821072175], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 6, 6, 100.0, 143.0, 139, 154, 141.0, 154.0, 154.0, 154.0, 0.07555533168790611, 0.02228292008764418, 0.04670559077973102], "isController": false}, {"data": ["https://demoqa.com/books", 51, 0, 0.0, 1363.8235294117653, 1083, 2450, 1134.0, 1828.0, 1951.0, 2450.0, 0.24013447530617146, 287.2843167173617, 0.47417178620027217], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 24, 7, 29.166666666666668, 830.4583333333333, 272, 2402, 622.5, 1679.5, 2276.75, 2402.0, 0.10142030688094524, 0.03184241080295302, 0.045757990018551464], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 7, 0, 0.0, 254.0, 137, 415, 147.0, 415.0, 415.0, 415.0, 0.05326799126404943, 0.014357388270388323, 0.03136777219943536], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 7, 0, 0.0, 177.85714285714286, 136, 414, 139.0, 414.0, 414.0, 414.0, 0.0532683966212617, 0.014357497526824444, 0.03131599098242143], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=b2e23052-39ad-4c78-94a0-42ce01e9cd2e", 1, 0, 0.0, 482.0, 482, 482, 482.0, 482.0, 482.0, 482.0, 2.074688796680498, 0.3748217064315353, 1.4304006742738589], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 18, 0, 0.0, 238.88888888888889, 135, 958, 139.5, 478.30000000000075, 958.0, 958.0, 0.10027911019002891, 5.038377868748572, 0.05847438565117354], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e9fe97c2-21b7-4eba-8649-3a6a68e5a141", 3, 0, 0.0, 309.3333333333333, 229, 448, 251.0, 448.0, 448.0, 448.0, 0.029852825569940195, 0.02994028501985213, 0.019143901814056702], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 18, 0, 0.0, 216.61111111111111, 135, 1127, 140.0, 473.60000000000105, 1127.0, 1127.0, 0.10027799288026251, 1.6635853525885649, 0.05857166185703701], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 18, 0, 0.0, 160.61111111111111, 136, 406, 142.0, 243.10000000000025, 406.0, 406.0, 0.10027966885424908, 0.07452424609187847, 0.05033569315535549], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 7, 0, 0.0, 178.71428571428572, 134, 416, 141.0, 416.0, 416.0, 416.0, 0.05326758591300642, 0.014253240761878672, 0.030379170091011473], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/dd15196b-b196-409f-bd2e-07fff7c8fa2e", 1, 0, 0.0, 261.0, 261, 261, 261.0, 261.0, 261.0, 261.0, 3.8314176245210727, 1.2235093390804597, 2.286129070881226], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 18, 0, 0.0, 184.38888888888886, 135, 422, 138.0, 421.1, 422.0, 422.0, 0.10028078620136381, 0.03520055809043098, 0.056723495927485844], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 7, 0, 0.0, 218.42857142857142, 135, 425, 143.0, 425.0, 425.0, 425.0, 0.0532683966212617, 0.03958715803591812, 0.026738238147781753], "isController": false}, {"data": ["deleteAccount", 16, 5, 31.25, 517.4375, 136, 1220, 498.0, 1217.9, 1220.0, 1220.0, 0.09503388551980566, 0.019750389416194964, 0.06465714855281211], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 7, 0, 0.0, 179.85714285714286, 135, 421, 141.0, 421.0, 421.0, 421.0, 0.0533731853116994, 0.0420105345324509, 0.01897249946626815], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=3f4b39e2-82e3-4331-bb49-41ba6189ac06", 1, 0, 0.0, 956.0, 956, 956, 956.0, 956.0, 956.0, 956.0, 1.0460251046025104, 0.188979144874477, 0.7211852771966527], "isController": false}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 23, 0, 0.0, 1238.3478260869567, 819, 2434, 1094.0, 1875.2000000000007, 2361.199999999999, 2434.0, 0.10345215337906219, 0.053544571573147424, 0.04758394945462724], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 7, 0, 0.0, 475.57142857142856, 273, 840, 295.0, 840.0, 840.0, 840.0, 0.05321251558366528, 0.08246900608523125, 0.1196761947159972], "isController": false}, {"data": ["addBook", 57, 14, 24.56140350877193, 1222.8947368421047, 686, 2308, 1085.0, 2020.6000000000004, 2231.7999999999997, 2308.0, 0.2778346445178838, 82.76968143912254, 1.0093973303502668], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/2fbc8786-4e7e-42d6-b63a-a110e3be9b83", 3, 0, 0.0, 571.3333333333333, 241, 1220, 253.0, 1220.0, 1220.0, 1220.0, 0.01705630855999272, 0.023513498291526425, 0.010937802038797417], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=e368a8f9-adee-4f82-b10f-ef924a192b74", 1, 0, 0.0, 244.0, 244, 244, 244.0, 244.0, 244.0, 244.0, 4.0983606557377055, 0.7404264856557378, 2.82562756147541], "isController": false}, {"data": ["https://demoqa.com/books-0", 51, 0, 0.0, 250.90196078431373, 135, 822, 143.0, 552.8, 564.6, 822.0, 0.24122827763009771, 0.1792721867934613, 0.11660937248720543], "isController": false}, {"data": ["https://demoqa.com/books-3", 51, 0, 0.0, 801.392156862745, 668, 1221, 692.0, 987.2, 1093.0, 1221.0, 0.24144297684987928, 70.99225185520523, 0.12142884089617953], "isController": false}, {"data": ["https://demoqa.com/books-1", 51, 0, 0.0, 178.76470588235296, 134, 565, 140.0, 412.40000000000003, 417.59999999999997, 565.0, 0.24204801093487485, 0.42831151934960277, 0.11771475531793718], "isController": false}, {"data": ["https://demoqa.com/books-2", 51, 0, 0.0, 1108.6078431372553, 934, 2281, 989.0, 1270.0, 1378.0, 2281.0, 0.24110853193269763, 216.9498808566326, 0.12102518106777986], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 15, 0, 0.0, 143.33333333333334, 139, 155, 143.0, 149.0, 155.0, 155.0, 0.08622077115857725, 0.06441297845342929, 0.030648789747775504], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 165, 14, 8.484848484848484, 193.16969696969696, 136, 650, 144.0, 321.6000000000002, 426.19999999999993, 631.5200000000001, 0.6730875136147247, 1.4586391228547884, 0.3240787305875442], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 7, 0, 0.0, 143.85714285714283, 139, 153, 143.0, 153.0, 153.0, 153.0, 0.047233787002611355, 0.036578508879951954, 0.016790135223584503], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 15, 0, 0.0, 141.33333333333337, 137, 145, 141.0, 145.0, 145.0, 145.0, 0.09563642855321211, 0.07761120324972584, 0.03399576171227462], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=195b467a-f9ee-4014-93c9-f23f420e8aeb", 1, 0, 0.0, 451.0, 451, 451, 451.0, 451.0, 451.0, 451.0, 2.2172949002217295, 0.4005855044345898, 1.5287208980044344], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=2fbc8786-4e7e-42d6-b63a-a110e3be9b83", 1, 0, 0.0, 473.0, 473, 473, 473.0, 473.0, 473.0, 473.0, 2.1141649048625792, 0.3819536205073996, 1.457617600422833], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/5ab20123-c58e-48b3-ada4-b7b80cae3612", 3, 0, 0.0, 512.3333333333334, 231, 854, 452.0, 854.0, 854.0, 854.0, 0.06708857928751928, 0.030355835029183532, 0.04302229856654069], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 7, 0, 0.0, 437.7142857142857, 276, 831, 285.0, 831.0, 831.0, 831.0, 0.045084501236603465, 0.0698721713500876, 0.10139609994911891], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 18, 0, 0.0, 426.8333333333334, 275, 1266, 286.5, 866.4000000000007, 1266.0, 1266.0, 0.10020095858917051, 6.806396917915931, 0.2239300068470655], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 11, 0, 0.0, 166.27272727272725, 140, 412, 142.0, 358.4000000000002, 412.0, 412.0, 0.05496784381137035, 0.04557392519126311, 0.019539350729823053], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/b2e23052-39ad-4c78-94a0-42ce01e9cd2e", 3, 0, 0.0, 1499.3333333333333, 478, 2452, 1568.0, 2452.0, 2452.0, 2452.0, 0.022902686485124706, 0.022969784199436592, 0.014686944132713433], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 18, 0, 0.0, 147.05555555555557, 138, 202, 143.0, 161.50000000000006, 202.0, 202.0, 0.09569835877314704, 0.07429706564907411, 0.03401777597014211], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 15, 0, 0.0, 158.26666666666665, 136, 422, 139.0, 254.60000000000008, 422.0, 422.0, 0.0872651114084589, 0.06485229470882542, 0.0438029953749491], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 15, 0, 0.0, 174.26666666666665, 135, 412, 138.0, 405.4, 412.0, 412.0, 0.08726358839510626, 0.04082526993536677, 0.048790344865701336], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 15, 0, 0.0, 375.20000000000005, 135, 1230, 143.0, 1219.8, 1230.0, 1230.0, 0.08671472589475145, 10.423731056445506, 0.04998516816875842], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 15, 0, 0.0, 304.0666666666667, 134, 967, 139.0, 961.6, 967.0, 967.0, 0.08684676756331129, 3.4250646284695287, 0.05014609254681041], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 7, 15.909090909090908, 0.5573248407643312], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 6, 13.636363636363637, 0.47770700636942676], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 5, 11.363636363636363, 0.3980891719745223], "isController": false}, {"data": ["401/Unauthorized", 26, 59.09090909090909, 2.070063694267516], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1256, 44, "401/Unauthorized", 26, "406/Not Acceptable", 7, "Test failed: code expected to contain /200/", 6, "Test failed: code expected to contain /204/", 5, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 17, 6, "401/Unauthorized", 6, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 18, 11, "Test failed: code expected to contain /200/", 6, "Test failed: code expected to contain /204/", 5, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 6, 6, "401/Unauthorized", 6, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 24, 7, "406/Not Acceptable", 7, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 165, 14, "401/Unauthorized", 14, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
