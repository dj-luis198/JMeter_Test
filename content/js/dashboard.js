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

    var data = {"OkPercent": 98.0330448465775, "KoPercent": 1.966955153422502};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.775235531628533, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.10714285714285714, 500, 1500, "see books"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=14b4f40b-19bb-4cb6-b89c-da921b73ad1a"], "isController": false}, {"data": [0.7333333333333333, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.7333333333333333, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=fea820c9-a802-466e-9d62-08ee4e1a8e94"], "isController": false}, {"data": [0.8, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=f9b7365a-6803-45ce-b096-400fcbb56ec3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/ec8b5aa5-a509-425a-8c09-6ee8a600ad56"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.7222222222222222, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.7222222222222222, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.6, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=de464037-7907-42dd-a4ef-40ab7f92b881"], "isController": false}, {"data": [0.75, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.7708333333333334, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.0625, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=55d5a116-9b93-49c8-8195-dfba09ccb48b"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=109e5c85-3398-4491-a4a6-0200286c5707"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/becfe1c5-b1c8-4f8c-a5a7-14bfcc072575"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/b89cf1c7-fb2b-4d2f-9550-fbd0771dd727"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/9082fd42-3b0c-40c6-b5a3-2b59da4b5db9"], "isController": false}, {"data": [0.6944444444444444, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=c914a98d-d1b4-4106-aa39-db59762c54ba"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=d5e455d4-015e-4ca8-87b2-5fc8027cda79"], "isController": false}, {"data": [0.9411764705882353, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.35, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/d44b1dc8-f54e-48b9-8240-2ba19478a21f"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/530709b2-3b3f-4355-909a-65250e3dd4d4"], "isController": false}, {"data": [0.375, 500, 1500, "register"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/de464037-7907-42dd-a4ef-40ab7f92b881"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/34b713c2-f9b0-4c14-800f-e1679a989c5f"], "isController": false}, {"data": [0.8611111111111112, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [0.9615384615384616, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [0.9615384615384616, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.4732142857142857, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.375, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/fea820c9-a802-466e-9d62-08ee4e1a8e94"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/f9b7365a-6803-45ce-b096-400fcbb56ec3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=9082fd42-3b0c-40c6-b5a3-2b59da4b5db9"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/3298629f-88e6-47b6-99dc-90bde37f19b2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/14b4f40b-19bb-4cb6-b89c-da921b73ad1a"], "isController": false}, {"data": [0.6071428571428571, 500, 1500, "deleteAccount"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=ec8b5aa5-a509-425a-8c09-6ee8a600ad56"], "isController": false}, {"data": [0.375, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=becfe1c5-b1c8-4f8c-a5a7-14bfcc072575"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/68a427e7-1c8e-4ec5-9fb8-96e2a137f198"], "isController": false}, {"data": [0.28846153846153844, 500, 1500, "addBook"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.93125, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [0.9615384615384616, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [0.9411764705882353, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=3298629f-88e6-47b6-99dc-90bde37f19b2"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=b89cf1c7-fb2b-4d2f-9550-fbd0771dd727"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/109e5c85-3398-4491-a4a6-0200286c5707"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/d5e455d4-015e-4ca8-87b2-5fc8027cda79"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/55d5a116-9b93-49c8-8195-dfba09ccb48b"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/c914a98d-d1b4-4106-aa39-db59762c54ba"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.9166666666666666, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.9166666666666666, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1271, 25, 1.966955153422502, 363.0826121164433, 108, 2537, 129.0, 894.8, 1086.7999999999997, 1537.9199999999983, 5.004488683791914, 747.5033388277054, 3.6490050761009085], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 56, 0, 0.0, 1649.9464285714287, 1323, 2062, 1596.5, 1936.2, 1994.1499999999999, 2062.0, 0.23299548987301746, 280.3703469487472, 1.145637003428362], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=14b4f40b-19bb-4cb6-b89c-da921b73ad1a", 1, 0, 0.0, 414.0, 414, 414, 414.0, 414.0, 414.0, 414.0, 2.4154589371980677, 0.4363866243961353, 1.6653457125603865], "isController": false}, {"data": ["deleteBook", 15, 2, 13.333333333333334, 462.7999999999999, 116, 761, 472.0, 671.0, 761.0, 761.0, 0.08013676674858425, 0.01569866739234961, 0.05395666938241265], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 15, 2, 13.333333333333334, 462.7999999999999, 116, 761, 472.0, 671.0, 761.0, 761.0, 0.07787676780262912, 0.015255937130085353, 0.052434995612942084], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 17, 0, 0.0, 151.94117647058823, 109, 330, 112.0, 330.0, 330.0, 330.0, 0.08320159747067143, 0.029613803879152127, 0.04703987375381136], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 17, 0, 0.0, 125.82352941176471, 111, 329, 113.0, 158.59999999999985, 329.0, 329.0, 0.08320119026643957, 0.06183213456324269, 0.04176309745795893], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 17, 0, 0.0, 218.7647058823529, 108, 777, 112.0, 432.1999999999997, 777.0, 777.0, 0.08320363355162051, 1.4602027385007683, 0.0485752830758915], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 17, 0, 0.0, 179.4705882352941, 109, 780, 113.0, 433.5999999999997, 780.0, 780.0, 0.08320078306619356, 4.424883190077083, 0.04849236816346507], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=fea820c9-a802-466e-9d62-08ee4e1a8e94", 1, 0, 0.0, 543.0, 543, 543, 543.0, 543.0, 543.0, 543.0, 1.8416206261510129, 0.3327146639042357, 1.2697110957642725], "isController": false}, {"data": ["goToProfile", 15, 2, 13.333333333333334, 354.4, 114, 1971, 243.0, 1028.4000000000005, 1971.0, 1971.0, 0.08046260634474472, 0.13441341251300812, 0.05200734087178552], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=f9b7365a-6803-45ce-b096-400fcbb56ec3", 1, 0, 0.0, 209.0, 209, 209, 209.0, 209.0, 209.0, 209.0, 4.784688995215311, 0.8644213516746412, 3.2988187799043063], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 16, 0, 0.0, 114.62500000000003, 110, 120, 114.0, 119.3, 120.0, 120.0, 0.07933359777865927, 0.05895787881792939, 0.03982174732249107], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 16, 0, 0.0, 154.625, 109, 347, 112.5, 340.7, 347.0, 347.0, 0.0793359580312782, 0.028675997525709807, 0.04482985226157065], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/ec8b5aa5-a509-425a-8c09-6ee8a600ad56", 3, 0, 0.0, 317.0, 203, 540, 208.0, 540.0, 540.0, 540.0, 0.07916402786573781, 0.03581966104602069, 0.05076599443213004], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 7, 0, 0.0, 654.0000000000001, 543, 885, 570.0, 885.0, 885.0, 885.0, 0.047377326565143825, 13.930507085448392, 0.027019881556683587], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 7, 0, 0.0, 941.8571428571429, 791, 1028, 992.0, 1028.0, 1028.0, 1028.0, 0.04731296172381397, 42.57228612640334, 0.02693696941892924], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 7, 0, 0.0, 148.14285714285714, 113, 345, 116.0, 345.0, 345.0, 345.0, 0.04759573542210618, 0.08422214119614882, 0.02635427928157637], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 4, 0, 0.0, 171.0, 110, 345, 114.5, 345.0, 345.0, 345.0, 0.02257705832218591, 0.016778458382015117, 0.011332624978128475], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 4, 0, 0.0, 227.5, 111, 344, 227.5, 344.0, 344.0, 344.0, 0.022548676956379587, 0.006033532701218756, 0.012859792326685231], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 4, 0, 0.0, 225.0, 112, 340, 224.0, 340.0, 340.0, 340.0, 0.022549058294952958, 0.00607767586856154, 0.01325637997418133], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 4, 0, 0.0, 196.0, 112, 446, 113.0, 446.0, 446.0, 446.0, 0.022577440621331168, 0.006085325792468166, 0.013295113959631536], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 7, 0, 0.0, 117.57142857142857, 112, 133, 116.0, 133.0, 133.0, 133.0, 0.04759444096929479, 0.035370478103157556, 0.026725394098969242], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 16, 0, 0.0, 195.56250000000003, 108, 770, 112.5, 476.7000000000003, 770.0, 770.0, 0.0793359580312782, 4.481711705834663, 0.04621474508364985], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 18, 0, 0.0, 604.5555555555555, 111, 1013, 770.5, 1009.4, 1013.0, 1013.0, 0.08819163061425471, 44.09666698411571, 0.04763649492163194], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 16, 0, 0.0, 239.24999999999997, 110, 781, 115.0, 481.4000000000003, 781.0, 781.0, 0.07924518956935192, 1.4763189216463188, 0.046239258562195094], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 18, 0, 0.0, 517.1111111111112, 109, 935, 716.5, 899.0, 935.0, 935.0, 0.0881903343393564, 14.416612517393093, 0.04772191811527456], "isController": false}, {"data": ["deleteBooks", 15, 2, 13.333333333333334, 564.1999999999999, 118, 1647, 486.0, 1536.6000000000001, 1647.0, 1647.0, 0.07802340702210664, 0.015284663524057216, 0.053051853055916774], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=de464037-7907-42dd-a4ef-40ab7f92b881", 1, 0, 0.0, 630.0, 630, 630, 630.0, 630.0, 630.0, 630.0, 1.5873015873015872, 0.2867683531746032, 1.0943700396825398], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 4, 0, 0.0, 483.5, 233, 690, 505.5, 690.0, 690.0, 690.0, 0.02253381480584302, 0.03492301181335241, 0.05067907763462546], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 24, 0, 0.0, 533.2916666666667, 153, 1268, 452.0, 972.0, 1226.75, 1268.0, 0.10631464705752065, 0.0653046025382622, 0.04807000155042194], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 18, 0, 0.0, 126.11111111111111, 112, 329, 114.0, 139.1000000000003, 329.0, 329.0, 0.08818860603210066, 0.06553860272502793, 0.04426654638720677], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 18, 0, 0.0, 176.3888888888889, 110, 374, 114.5, 338.90000000000003, 374.0, 374.0, 0.08819119851838787, 0.09718639454782413, 0.046181719189424895], "isController": false}, {"data": ["login", 24, 0, 0.0, 2346.791666666666, 1313, 4486, 2321.0, 3225.0, 4183.75, 4486.0, 0.10654260372366399, 37.32110328056885, 0.2122788547335991], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=55d5a116-9b93-49c8-8195-dfba09ccb48b", 1, 0, 0.0, 455.0, 455, 455, 455.0, 455.0, 455.0, 455.0, 2.197802197802198, 0.39706387362637363, 1.5152815934065933], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 16, 0, 0.0, 116.74999999999999, 112, 131, 116.0, 124.0, 131.0, 131.0, 0.0793044995390426, 0.06420256847447882, 0.028190271320519048], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=109e5c85-3398-4491-a4a6-0200286c5707", 1, 0, 0.0, 620.0, 620, 620, 620.0, 620.0, 620.0, 620.0, 1.6129032258064515, 0.2913936491935484, 1.1120211693548387], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/becfe1c5-b1c8-4f8c-a5a7-14bfcc072575", 3, 0, 0.0, 623.3333333333333, 213, 1349, 308.0, 1349.0, 1349.0, 1349.0, 0.018098783158478977, 0.024950633683645335, 0.01160631602285273], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/b89cf1c7-fb2b-4d2f-9550-fbd0771dd727", 3, 0, 0.0, 480.66666666666663, 214, 959, 269.0, 959.0, 959.0, 959.0, 0.06599788806758183, 0.02921781502991904, 0.04232286441833861], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/9082fd42-3b0c-40c6-b5a3-2b59da4b5db9", 3, 0, 0.0, 850.3333333333334, 248, 1877, 426.0, 1877.0, 1877.0, 1877.0, 0.03617595986880185, 0.03015840925260467, 0.023198776348157438], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 18, 0, 0.0, 740.6666666666667, 226, 1130, 904.5, 1127.3, 1130.0, 1130.0, 0.0881385145722344, 58.64087962237544, 0.18569721543501255], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=c914a98d-d1b4-4106-aa39-db59762c54ba", 1, 0, 0.0, 1647.0, 1647, 1647, 1647.0, 1647.0, 1647.0, 1647.0, 0.6071645415907712, 0.10969281268973892, 0.4186114905889496], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=d5e455d4-015e-4ca8-87b2-5fc8027cda79", 1, 0, 0.0, 225.0, 225, 225, 225.0, 225.0, 225.0, 225.0, 4.444444444444445, 0.8029513888888888, 3.064236111111111], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 17, 0, 0.0, 373.7647058823529, 224, 894, 250.0, 713.1999999999998, 894.0, 894.0, 0.08315398160829583, 5.973119405449031, 0.18576374027832127], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 10, 3, 30.0, 785.7000000000002, 114, 1142, 1052.0, 1141.8, 1142.0, 1142.0, 0.06660051015990782, 55.77950121629182, 0.1182484253141879], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/d44b1dc8-f54e-48b9-8240-2ba19478a21f", 1, 0, 0.0, 436.0, 436, 436, 436.0, 436.0, 436.0, 436.0, 2.293577981651376, 0.732421875, 1.3685313933486238], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/530709b2-3b3f-4355-909a-65250e3dd4d4", 1, 0, 0.0, 275.0, 275, 275, 275.0, 275.0, 275.0, 275.0, 3.6363636363636362, 1.1612215909090908, 2.169744318181818], "isController": false}, {"data": ["register", 24, 7, 29.166666666666668, 805.3333333333334, 232, 1939, 826.0, 1154.5, 1743.25, 1939.0, 0.10701005002719839, 0.033597393636469026, 0.0482799249146149], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/de464037-7907-42dd-a4ef-40ab7f92b881", 3, 0, 0.0, 286.6666666666667, 214, 431, 215.0, 431.0, 431.0, 431.0, 0.030280396471324463, 0.02524352062599673, 0.019418092789228254], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 16, 0, 0.0, 384.25, 226, 894, 448.5, 600.0000000000003, 894.0, 894.0, 0.07919890309519213, 6.036910285276924, 0.17685370291996455], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 17, 0, 0.0, 144.0, 113, 350, 117.0, 346.8, 350.0, 350.0, 0.10600288078417189, 0.08229715842130533, 0.037680711528748606], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/34b713c2-f9b0-4c14-800f-e1679a989c5f", 1, 0, 0.0, 1076.0, 1076, 1076, 1076.0, 1076.0, 1076.0, 1076.0, 0.929368029739777, 0.29678061105947956, 0.5545350255576208], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 18, 0, 0.0, 467.00000000000006, 225, 1251, 342.5, 1132.2000000000003, 1251.0, 1251.0, 0.09870152658361116, 19.807696739902287, 0.21777309478636603], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 13, 0, 0.0, 113.46153846153847, 111, 117, 113.0, 117.0, 117.0, 117.0, 0.06392227051904883, 0.04750473424316031, 0.03208598344413193], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 13, 0, 0.0, 130.6923076923077, 109, 337, 113.0, 251.79999999999993, 337.0, 337.0, 0.06392447077914096, 0.02449029454429228, 0.036043951146952524], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 13, 0, 0.0, 163.15384615384616, 109, 770, 113.0, 509.19999999999976, 770.0, 770.0, 0.06392509945270279, 4.440513430724861, 0.03715838488318918], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 13, 0, 0.0, 163.23076923076923, 111, 761, 113.0, 503.7999999999998, 761.0, 761.0, 0.063923527791983, 1.4617224839945322, 0.03721989662827977], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, 100.0, 119.0, 118, 120, 119.0, 120.0, 120.0, 120.0, 0.018791164394501705, 0.005541925436659682, 0.011616022521210526], "isController": false}, {"data": ["https://demoqa.com/books", 56, 0, 0.0, 1065.0892857142862, 872, 1593, 908.5, 1475.3, 1529.6, 1593.0, 0.2419267739496706, 289.428528998812, 0.4777108759045253], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 24, 7, 29.166666666666668, 805.3333333333334, 232, 1939, 826.0, 1154.5, 1743.25, 1939.0, 0.10737102056155044, 0.03371072569388522, 0.04844278466741826], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/fea820c9-a802-466e-9d62-08ee4e1a8e94", 3, 0, 0.0, 437.6666666666667, 353, 560, 400.0, 560.0, 560.0, 560.0, 0.025628977830934176, 0.02570406272692324, 0.01643524945538422], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/f9b7365a-6803-45ce-b096-400fcbb56ec3", 3, 0, 0.0, 354.0, 277, 437, 348.0, 437.0, 437.0, 437.0, 0.07975753708725475, 0.036088208512787795, 0.05114659767639709], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 5, 0, 0.0, 157.2, 110, 339, 112.0, 339.0, 339.0, 339.0, 0.02962137952688733, 0.00798388745060635, 0.01744305845186822], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 5, 0, 0.0, 112.0, 110, 113, 112.0, 113.0, 113.0, 113.0, 0.029621204042701927, 0.007983840152134504, 0.017414028157916563], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=9082fd42-3b0c-40c6-b5a3-2b59da4b5db9", 1, 0, 0.0, 573.0, 573, 573, 573.0, 573.0, 573.0, 573.0, 1.7452006980802792, 0.3152950479930192, 1.2032340750436301], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/3298629f-88e6-47b6-99dc-90bde37f19b2", 3, 0, 0.0, 395.3333333333333, 243, 505, 438.0, 505.0, 505.0, 505.0, 0.03555387003875372, 0.022857712671399282, 0.02279984504438308], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 17, 0, 0.0, 196.8823529411765, 109, 434, 114.0, 362.79999999999995, 434.0, 434.0, 0.10076283392506802, 0.027158732581365988, 0.05923752541297944], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 17, 0, 0.0, 164.94117647058826, 109, 347, 113.0, 337.4, 347.0, 347.0, 0.1008961956199181, 0.027194677725681047, 0.05941445894415098], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 5, 0, 0.0, 157.4, 110, 339, 113.0, 339.0, 339.0, 339.0, 0.02962155501315197, 0.007926080150003555, 0.016893543093438233], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 17, 0, 0.0, 128.11764705882354, 111, 354, 113.0, 164.39999999999984, 354.0, 354.0, 0.10074969626929801, 0.0748735535751326, 0.05057162488517498], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 5, 0, 0.0, 114.4, 111, 116, 115.0, 116.0, 116.0, 116.0, 0.029620502126752053, 0.022012892693806945, 0.01486810360659234], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 17, 0, 0.0, 126.11764705882354, 110, 341, 113.0, 161.79999999999984, 341.0, 341.0, 0.10089499798210004, 0.026997294381929115, 0.05754167853666643], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/14b4f40b-19bb-4cb6-b89c-da921b73ad1a", 3, 0, 0.0, 881.6666666666666, 225, 1971, 449.0, 1971.0, 1971.0, 1971.0, 0.03977988463833455, 0.026040803387920173, 0.025509886958827818], "isController": false}, {"data": ["deleteAccount", 14, 1, 7.142857142857143, 722.7142857142858, 115, 1946, 550.0, 1647.5, 1946.0, 1946.0, 0.0911957059850439, 0.017041943103650436, 0.062067278410719406], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 5, 0, 0.0, 219.4, 115, 352, 171.0, 352.0, 352.0, 352.0, 0.029500613612763144, 0.023220209542858493, 0.010486546245161899], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=ec8b5aa5-a509-425a-8c09-6ee8a600ad56", 1, 0, 0.0, 292.0, 292, 292, 292.0, 292.0, 292.0, 292.0, 3.4246575342465753, 0.6187125428082192, 2.361140839041096], "isController": false}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 24, 0, 0.0, 1197.291666666667, 777, 2537, 955.5, 1979.0, 2400.25, 2537.0, 0.10461618935530273, 0.05414705113116255, 0.048119360533542564], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 5, 0, 0.0, 273.8, 224, 456, 229.0, 456.0, 456.0, 456.0, 0.029600686735932275, 0.045875283056566914, 0.06657263823520707], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=becfe1c5-b1c8-4f8c-a5a7-14bfcc072575", 1, 0, 0.0, 668.0, 668, 668, 668.0, 668.0, 668.0, 668.0, 1.4970059880239521, 0.27045518338323354, 1.0321154565868262], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/68a427e7-1c8e-4ec5-9fb8-96e2a137f198", 1, 0, 0.0, 205.0, 205, 205, 205.0, 205.0, 205.0, 205.0, 4.878048780487805, 1.557736280487805, 2.9106326219512195], "isController": false}, {"data": ["addBook", 52, 11, 21.153846153846153, 1072.8461538461538, 579, 1975, 977.0, 1601.6000000000001, 1677.6999999999996, 1975.0, 0.243649875129439, 90.69541722991177, 0.881176282734595], "isController": true}, {"data": ["https://demoqa.com/books-0", 56, 0, 0.0, 191.28571428571428, 111, 467, 116.0, 455.3, 460.15, 467.0, 0.24273948851322064, 0.18039526441265713, 0.11733988946684006], "isController": false}, {"data": ["https://demoqa.com/books-3", 56, 0, 0.0, 668.7321428571428, 536, 1026, 568.0, 878.6, 916.55, 1026.0, 0.24269004580774617, 71.35893153540458, 0.12205602889745044], "isController": false}, {"data": ["https://demoqa.com/books-1", 56, 0, 0.0, 168.33928571428572, 109, 474, 115.0, 337.3, 347.0, 474.0, 0.24313681221588812, 0.4302381872413958, 0.11824427000342996], "isController": false}, {"data": ["https://demoqa.com/books-2", 56, 0, 0.0, 859.3750000000002, 759, 1126, 784.5, 1021.7, 1110.4, 1126.0, 0.24244418372073892, 218.1517026833376, 0.12169561565669904], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 18, 0, 0.0, 117.22222222222224, 113, 124, 117.0, 122.2, 124.0, 124.0, 0.09785852918630633, 0.07310720198000424, 0.03478564904669483], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 160, 11, 6.875, 170.63125000000008, 111, 493, 117.0, 339.1, 362.9, 489.94999999999993, 0.6701682960133363, 1.5851868984192405, 0.31683695093320935], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 13, 0, 0.0, 134.6153846153846, 114, 348, 118.0, 256.3999999999999, 348.0, 348.0, 0.06715049458921976, 0.052002287313721945, 0.023869902373511713], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 17, 0, 0.0, 130.11764705882354, 111, 351, 115.0, 174.99999999999983, 351.0, 351.0, 0.08776186592051873, 0.07122081111323346, 0.03119660077643439], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 13, 0, 0.0, 280.46153846153845, 225, 883, 230.0, 625.3999999999997, 883.0, 883.0, 0.06388614506086383, 5.970628651953196, 0.1424240630236821], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 17, 0, 0.0, 340.82352941176464, 226, 702, 233.0, 578.7999999999998, 702.0, 702.0, 0.10055125748219651, 0.1558348101799276, 0.22614213474755718], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=3298629f-88e6-47b6-99dc-90bde37f19b2", 1, 0, 0.0, 486.0, 486, 486, 486.0, 486.0, 486.0, 486.0, 2.05761316872428, 0.37173675411522633, 1.418627829218107], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=b89cf1c7-fb2b-4d2f-9550-fbd0771dd727", 1, 0, 0.0, 1463.0, 1463, 1463, 1463.0, 1463.0, 1463.0, 1463.0, 0.6835269993164731, 0.12348876452494872, 0.47125982570061514], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/109e5c85-3398-4491-a4a6-0200286c5707", 3, 0, 0.0, 490.33333333333337, 265, 772, 434.0, 772.0, 772.0, 772.0, 0.04174203422846807, 0.03392899071239738, 0.026768166481146514], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/d5e455d4-015e-4ca8-87b2-5fc8027cda79", 3, 0, 0.0, 404.0, 225, 757, 230.0, 757.0, 757.0, 757.0, 0.06875529988769967, 0.03110998269658286, 0.04409112655558866], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/55d5a116-9b93-49c8-8195-dfba09ccb48b", 3, 0, 0.0, 813.0, 240, 1946, 253.0, 1946.0, 1946.0, 1946.0, 0.02058319039451115, 0.02837558962264151, 0.013199506861063465], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 4, 0, 0.0, 115.0, 112, 117, 115.5, 117.0, 117.0, 117.0, 0.022739676187011098, 0.018853501057394945, 0.008083244269601601], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 18, 0, 0.0, 128.38888888888886, 111, 344, 115.0, 150.5000000000003, 344.0, 344.0, 0.09117663446780705, 0.07078654726748691, 0.032410444283478286], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/c914a98d-d1b4-4106-aa39-db59762c54ba", 3, 0, 0.0, 457.33333333333337, 216, 939, 217.0, 939.0, 939.0, 939.0, 0.02431453279625232, 0.024385766779053842, 0.015592327346555036], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 18, 0, 0.0, 128.55555555555554, 110, 336, 113.0, 185.70000000000024, 336.0, 336.0, 0.09913422774436588, 0.07367299542330315, 0.04976073541074615], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 18, 0, 0.0, 206.94444444444446, 109, 454, 115.5, 355.90000000000015, 454.0, 454.0, 0.09901316875144393, 0.051279281081883885, 0.055082521287831275], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 18, 0, 0.0, 302.5, 109, 1081, 113.5, 1013.5000000000001, 1081.0, 1081.0, 0.09876976767155761, 14.834386377385565, 0.05665114929599105], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 18, 0, 0.0, 239.44444444444443, 109, 795, 115.0, 612.3000000000003, 795.0, 795.0, 0.0987616387847929, 4.8620496229225765, 0.05674293374191389], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 7, 28.0, 0.5507474429583006], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 2, 8.0, 0.15735641227380015], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 1, 4.0, 0.07867820613690008], "isController": false}, {"data": ["401/Unauthorized", 15, 60.0, 1.1801730920535012], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1271, 25, "401/Unauthorized", 15, "406/Not Acceptable", 7, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 1, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 15, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 10, 3, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 1, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 24, 7, "406/Not Acceptable", 7, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 160, 11, "401/Unauthorized", 11, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
