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

    var data = {"OkPercent": 98.2089552238806, "KoPercent": 1.791044776119403};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7670089858793325, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.0, 500, 1500, "see books"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/f0576e3d-7b1a-4ce9-82e7-4c7054345023"], "isController": false}, {"data": [0.6071428571428571, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.6071428571428571, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=6341332f-5d3a-4466-a9d6-97c285d13dd0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.9444444444444444, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.9444444444444444, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=c7a2c9c1-8605-43e8-b4e9-1a3122b23b05"], "isController": false}, {"data": [0.8214285714285714, 500, 1500, "goToProfile"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/2af449ae-afeb-49f8-9793-e0542206735a"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/ce0d714a-de52-4d93-ba52-e8a8610f4c47"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/523dadba-c08d-4aec-ba52-43d1a4fba051"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.75, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.75, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.8, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.075, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/dd20c6d7-142a-4272-9355-080b058fe04e"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/bee4416e-b929-4deb-8d50-3a35cdc026de"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/6fbea2fd-bcb7-488a-b39e-f48d84205081"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=2af449ae-afeb-49f8-9793-e0542206735a"], "isController": false}, {"data": [0.6333333333333333, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=4f216465-acec-4f26-a00a-d9a4add84a39"], "isController": false}, {"data": [0.7222222222222222, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.25, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=6004dd0e-974b-4eba-8390-9f68c6742af7"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/94ef19b6-7873-4754-9350-5a547ab464c0"], "isController": false}, {"data": [0.2916666666666667, 500, 1500, "register"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=b59872ab-08c0-4070-b041-8ff76809ff7d"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.7666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/c7a2c9c1-8605-43e8-b4e9-1a3122b23b05"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=f0576e3d-7b1a-4ce9-82e7-4c7054345023"], "isController": false}, {"data": [0.7352941176470589, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.3620689655172414, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.2916666666666667, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.9411764705882353, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.6785714285714286, 500, 1500, "deleteAccount"], "isController": true}, {"data": [0.45, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=523dadba-c08d-4aec-ba52-43d1a4fba051"], "isController": false}, {"data": [0.325, 500, 1500, "addBook"], "isController": true}, {"data": [0.9051724137931034, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [0.9827586206896551, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.4827586206896552, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.9550561797752809, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=6fbea2fd-bcb7-488a-b39e-f48d84205081"], "isController": false}, {"data": [0.8571428571428571, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/4f216465-acec-4f26-a00a-d9a4add84a39"], "isController": false}, {"data": [0.7647058823529411, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=bee4416e-b929-4deb-8d50-3a35cdc026de"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/e5263e44-ddc8-4a6e-8e63-1b926c17b444"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/6341332f-5d3a-4466-a9d6-97c285d13dd0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/6004dd0e-974b-4eba-8390-9f68c6742af7"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=dd20c6d7-142a-4272-9355-080b058fe04e"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, "https://demoqa.com/Account/v1/User/b59872ab-08c0-4070-b041-8ff76809ff7d"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=94ef19b6-7873-4754-9350-5a547ab464c0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1340, 24, 1.791044776119403, 425.2141791044779, 139, 2281, 153.0, 1053.9, 1300.0500000000009, 1796.7199999999993, 5.196235443754629, 717.7907247076148, 3.81066480670198], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 58, 0, 0.0, 2156.068965517242, 1697, 2844, 2082.0, 2526.8, 2696.3999999999996, 2844.0, 0.26997588836031544, 324.87167053981216, 1.327469333881043], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/f0576e3d-7b1a-4ce9-82e7-4c7054345023", 3, 0, 0.0, 335.6666666666667, 242, 478, 287.0, 478.0, 478.0, 478.0, 0.042794174286407145, 0.02751253066915824, 0.027442878692780625], "isController": false}, {"data": ["deleteBook", 14, 2, 14.285714285714286, 519.357142857143, 147, 829, 507.5, 829.0, 829.0, 829.0, 0.08419989054014229, 0.016586250759302586, 0.05665402791226372], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 2, 14.285714285714286, 519.357142857143, 147, 829, 507.5, 829.0, 829.0, 829.0, 0.08219049408228443, 0.016190426568664287, 0.055302002365912074], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=6341332f-5d3a-4466-a9d6-97c285d13dd0", 1, 0, 0.0, 565.0, 565, 565, 565.0, 565.0, 565.0, 565.0, 1.7699115044247788, 0.3197594026548673, 1.2202710176991152], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 18, 0, 0.0, 162.16666666666663, 140, 457, 146.0, 179.80000000000044, 457.0, 457.0, 0.10669764850237995, 0.046356053016876016, 0.059855343181131115], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 18, 0, 0.0, 165.27777777777777, 143, 443, 148.0, 211.70000000000036, 443.0, 443.0, 0.10670081092616304, 0.07929620811993171, 0.053558805484421684], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 18, 0, 0.0, 357.83333333333337, 146, 1028, 293.5, 987.5000000000001, 1028.0, 1028.0, 0.1066982809721399, 3.5114339433906343, 0.06181229623592176], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 18, 0, 0.0, 341.3333333333333, 141, 1314, 148.5, 1056.6000000000004, 1314.0, 1314.0, 0.10669891344939804, 10.693104378953045, 0.06170846448408111], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=c7a2c9c1-8605-43e8-b4e9-1a3122b23b05", 1, 0, 0.0, 513.0, 513, 513, 513.0, 513.0, 513.0, 513.0, 1.949317738791423, 0.35217166179337234, 1.3439632066276803], "isController": false}, {"data": ["goToProfile", 14, 2, 14.285714285714286, 300.2857142857142, 147, 900, 251.5, 624.5, 900.0, 900.0, 0.08473037583973855, 0.18605102546450403, 0.05476504342431762], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/2af449ae-afeb-49f8-9793-e0542206735a", 3, 0, 0.0, 436.33333333333337, 258, 722, 329.0, 722.0, 722.0, 722.0, 0.019022617892674388, 0.02622421444514194, 0.01219874910435174], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 15, 0, 0.0, 167.93333333333334, 142, 448, 149.0, 272.2000000000001, 448.0, 448.0, 0.1380186049079416, 0.10257046712396832, 0.06927887004168162], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 15, 0, 0.0, 225.6, 147, 445, 148.0, 443.8, 445.0, 445.0, 0.1380211448393894, 0.036931439146477237, 0.07871518416621426], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 6, 0, 0.0, 777.8333333333334, 705, 1029, 733.5, 1029.0, 1029.0, 1029.0, 0.06486346241162354, 19.072011618667705, 0.03699244340662905], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/ce0d714a-de52-4d93-ba52-e8a8610f4c47", 1, 0, 0.0, 251.0, 251, 251, 251.0, 251.0, 251.0, 251.0, 3.9840637450199203, 1.2722547310756973, 2.3772099103585655], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 6, 0, 0.0, 1165.8333333333333, 986, 1394, 1144.0, 1394.0, 1394.0, 1394.0, 0.06487328085805726, 58.37309215114393, 0.036934690176022834], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 6, 0, 0.0, 291.1666666666667, 146, 439, 287.5, 439.0, 439.0, 439.0, 0.0652798328836278, 0.11551470428235704, 0.03614615746583689], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 14, 0, 0.0, 189.85714285714286, 140, 442, 149.5, 441.5, 442.0, 442.0, 0.07167027577698257, 0.05326277330691772, 0.035975118895868206], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 14, 0, 0.0, 253.7142857142857, 140, 463, 148.0, 456.0, 463.0, 463.0, 0.07167211033409443, 0.01917788889799011, 0.040875500424913225], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/523dadba-c08d-4aec-ba52-43d1a4fba051", 3, 0, 0.0, 380.6666666666667, 245, 487, 410.0, 487.0, 487.0, 487.0, 0.022675908359095685, 0.022742341684366472, 0.014541516753716958], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 14, 0, 0.0, 211.28571428571428, 140, 444, 148.0, 442.0, 444.0, 444.0, 0.07167064268089159, 0.01931747791008406, 0.04213449891982103], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 14, 0, 0.0, 232.14285714285714, 142, 447, 149.0, 445.0, 447.0, 447.0, 0.07166954198043421, 0.019317181236913908, 0.042203841615431475], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 6, 0, 0.0, 147.83333333333334, 146, 149, 148.0, 149.0, 149.0, 149.0, 0.06548859952629914, 0.04866877367140004, 0.03677338352306836], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 15, 0, 0.0, 855.1999999999999, 147, 1457, 1022.0, 1379.0, 1457.0, 1457.0, 0.07949462616327137, 47.69341166755877, 0.04217976583532953], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 15, 0, 0.0, 183.4, 142, 432, 147.0, 428.4, 432.0, 432.0, 0.13802749507701936, 0.03720272328247787, 0.08114507034801333], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 15, 0, 0.0, 711.8666666666667, 147, 1277, 978.0, 1181.6000000000001, 1277.0, 1277.0, 0.07949504745854333, 15.589931091043027, 0.04225762125644572], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 15, 0, 0.0, 204.73333333333335, 140, 439, 148.0, 438.4, 439.0, 439.0, 0.13765256492612646, 0.03710166789024502, 0.08105907876020924], "isController": false}, {"data": ["deleteBooks", 14, 2, 14.285714285714286, 421.3571428571429, 150, 565, 464.0, 558.5, 565.0, 565.0, 0.08217795048191498, 0.016187955647386155, 0.055820932044704806], "isController": true}, {"data": ["https://demoqa.com/books?book=9781491950296", 14, 0, 0.0, 489.28571428571433, 285, 890, 453.5, 886.5, 890.0, 890.0, 0.07161418370061179, 0.11098799759069425, 0.1610619776001064], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 20, 0, 0.0, 474.49999999999994, 168, 968, 464.0, 688.6, 954.0499999999997, 968.0, 0.08338336335134414, 0.05121888237108932, 0.037701657452805015], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 15, 0, 0.0, 147.79999999999998, 140, 150, 149.0, 150.0, 150.0, 150.0, 0.07949378358612356, 0.05907692315335941, 0.03990215308912843], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 15, 0, 0.0, 264.8, 141, 454, 149.0, 446.8, 454.0, 454.0, 0.0794942048724648, 0.10086862323986581, 0.040885691308103635], "isController": false}, {"data": ["login", 20, 0, 0.0, 2410.2500000000005, 1411, 3505, 2430.0, 3366.5, 3498.15, 3505.0, 0.08142692544143572, 29.334837123247794, 0.16336276916688042], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/dd20c6d7-142a-4272-9355-080b058fe04e", 3, 0, 0.0, 340.6666666666667, 264, 488, 270.0, 488.0, 488.0, 488.0, 0.017980006233068828, 0.02125175866935967, 0.01153014722628437], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/bee4416e-b929-4deb-8d50-3a35cdc026de", 3, 0, 0.0, 438.0, 238, 823, 253.0, 823.0, 823.0, 823.0, 0.0209810750702866, 0.02492185642300645, 0.013454660770984573], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/6fbea2fd-bcb7-488a-b39e-f48d84205081", 3, 0, 0.0, 338.6666666666667, 241, 478, 297.0, 478.0, 478.0, 478.0, 0.07773631840796019, 0.03517365969631012, 0.049850438562396356], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 15, 0, 0.0, 150.4, 144, 158, 150.0, 156.2, 158.0, 158.0, 0.12461473278447467, 0.10088438816243116, 0.04429664329448123], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=2af449ae-afeb-49f8-9793-e0542206735a", 1, 0, 0.0, 471.0, 471, 471, 471.0, 471.0, 471.0, 471.0, 2.1231422505307855, 0.3835755042462845, 1.463807059447983], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 15, 0, 0.0, 1024.333333333333, 297, 1605, 1181.0, 1528.2, 1605.0, 1605.0, 0.07943106178147985, 63.392477274442264, 0.1650935317300615], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=4f216465-acec-4f26-a00a-d9a4add84a39", 1, 0, 0.0, 464.0, 464, 464, 464.0, 464.0, 464.0, 464.0, 2.155172413793103, 0.3893622036637931, 1.4858903556034482], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 18, 0, 0.0, 559.1666666666667, 292, 1458, 582.0, 1204.2000000000005, 1458.0, 1458.0, 0.10660665107050844, 14.31781922769404, 0.23673015561609762], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 10, 4, 40.0, 848.7, 147, 1544, 1147.0, 1535.9, 1544.0, 1544.0, 0.10793541144978844, 77.48851837060703, 0.1746361227441499], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=6004dd0e-974b-4eba-8390-9f68c6742af7", 1, 0, 0.0, 451.0, 451, 451, 451.0, 451.0, 451.0, 451.0, 2.2172949002217295, 0.4005855044345898, 1.5287208980044344], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/94ef19b6-7873-4754-9350-5a547ab464c0", 3, 0, 0.0, 315.6666666666667, 235, 469, 243.0, 469.0, 469.0, 469.0, 0.02364513383145749, 0.027947747702481162, 0.01516305782811564], "isController": false}, {"data": ["register", 24, 8, 33.333333333333336, 852.6666666666666, 155, 1681, 886.0, 1558.0, 1675.25, 1681.0, 0.09553987993821754, 0.029856212480692982, 0.043104906769000494], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=b59872ab-08c0-4070-b041-8ff76809ff7d", 1, 0, 0.0, 467.0, 467, 467, 467.0, 467.0, 467.0, 467.0, 2.1413276231263385, 0.3868609475374732, 1.476345021413276], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 17, 0, 0.0, 149.7058823529412, 144, 152, 150.0, 152.0, 152.0, 152.0, 0.0979640759970726, 0.07605609415788352, 0.0348231676395844], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 15, 0, 0.0, 452.3333333333333, 292, 891, 300.0, 712.8000000000001, 891.0, 891.0, 0.13746208337533564, 0.21303938116861101, 0.309155447278709], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/c7a2c9c1-8605-43e8-b4e9-1a3122b23b05", 3, 0, 0.0, 891.0, 320, 1869, 484.0, 1869.0, 1869.0, 1869.0, 0.027073613154166176, 0.022570157320253772, 0.017361659477118284], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=f0576e3d-7b1a-4ce9-82e7-4c7054345023", 1, 0, 0.0, 495.0, 495, 495, 495.0, 495.0, 495.0, 495.0, 2.0202020202020203, 0.36497790404040403, 1.392834595959596], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 17, 0, 0.0, 475.8235294117647, 286, 900, 589.0, 677.5999999999998, 900.0, 900.0, 0.0849762066621346, 0.13169652341094493, 0.19111348041298434], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 14, 0, 0.0, 173.92857142857142, 141, 444, 149.0, 332.5, 444.0, 444.0, 0.06413927385179247, 0.04766600332149811, 0.03219490894513801], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 14, 0, 0.0, 169.07142857142856, 142, 442, 148.0, 297.5, 442.0, 442.0, 0.06413809848863151, 0.017161952134653356, 0.036578759294297665], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 14, 0, 0.0, 208.64285714285714, 140, 456, 148.0, 443.5, 456.0, 456.0, 0.06413868616482726, 0.0172873802553636, 0.03770653229611915], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 14, 0, 0.0, 188.7142857142857, 140, 437, 148.5, 434.0, 437.0, 437.0, 0.06413780465457211, 0.01728714266080264, 0.03776864863936229], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, 100.0, 150.0, 150, 150, 150.0, 150.0, 150.0, 150.0, 0.21317416329140906, 0.06286972393945854, 0.13177660680025582], "isController": false}, {"data": ["https://demoqa.com/books", 58, 0, 0.0, 1399.3620689655177, 1124, 2227, 1182.0, 1922.3, 2093.0999999999995, 2227.0, 0.2573602822088612, 307.8923704324096, 0.5081860260022629], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 24, 8, 33.333333333333336, 852.6666666666666, 155, 1681, 886.0, 1558.0, 1675.25, 1681.0, 0.09484741422236977, 0.02963981694449055, 0.04279248571360823], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 8, 0, 0.0, 183.25000000000003, 141, 440, 147.5, 440.0, 440.0, 440.0, 0.0499151442547669, 0.01345369122491764, 0.029393390610961367], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 8, 0, 0.0, 146.74999999999997, 141, 149, 148.0, 149.0, 149.0, 149.0, 0.0499129642685567, 0.013453103650509425, 0.02934336375944447], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 17, 0, 0.0, 234.2941176470588, 146, 1027, 148.0, 560.5999999999996, 1027.0, 1027.0, 0.1027233780280737, 5.463157099167336, 0.05987082912872448], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 17, 0, 0.0, 295.4705882352941, 139, 1030, 149.0, 684.3999999999996, 1030.0, 1030.0, 0.10254059401162931, 1.7995615070149829, 0.05986443341797958], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 17, 0, 0.0, 183.88235294117646, 140, 461, 149.0, 444.2, 461.0, 461.0, 0.10272461946571113, 0.07634124552090446, 0.05156294375524952], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 8, 0, 0.0, 147.625, 142, 149, 149.0, 149.0, 149.0, 149.0, 0.049912341450327864, 0.01335545073963851, 0.028465632233390107], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 17, 0, 0.0, 233.70588235294122, 142, 464, 149.0, 452.8, 464.0, 464.0, 0.10253997551104115, 0.036496880070450995, 0.057973255915651827], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 8, 0, 0.0, 147.25, 143, 151, 149.0, 151.0, 151.0, 151.0, 0.049912341450327864, 0.0370930584411128, 0.0250536557670591], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 8, 0, 0.0, 188.125, 150, 444, 151.5, 444.0, 444.0, 444.0, 0.05289850760085431, 0.04163691125614118, 0.01880376637374118], "isController": false}, {"data": ["deleteAccount", 14, 2, 14.285714285714286, 543.9285714285714, 147, 1350, 485.5, 1086.5, 1350.0, 1350.0, 0.08422420483326615, 0.016262039549280183, 0.057316639394067004], "isController": true}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 20, 0, 0.0, 1131.0999999999997, 820, 2281, 1040.5, 1510.8000000000002, 2243.0499999999993, 2281.0, 0.08250246476113474, 0.04270147101894669, 0.03794791103759225], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 8, 0, 0.0, 333.375, 291, 590, 298.5, 590.0, 590.0, 590.0, 0.049865674339747305, 0.07728205583708883, 0.11214907031683402], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=523dadba-c08d-4aec-ba52-43d1a4fba051", 1, 0, 0.0, 455.0, 455, 455, 455.0, 455.0, 455.0, 455.0, 2.197802197802198, 0.39706387362637363, 1.5152815934065933], "isController": false}, {"data": ["addBook", 60, 8, 13.333333333333334, 1272.5, 719, 2190, 1147.0, 2039.1, 2105.95, 2190.0, 0.2815553115409522, 74.03272369276215, 1.0273515220997456], "isController": true}, {"data": ["https://demoqa.com/books-0", 58, 0, 0.0, 267.2758620689655, 141, 846, 150.0, 606.5, 655.5999999999999, 846.0, 0.25887540951411764, 0.1923869010158628, 0.1251399684662971], "isController": false}, {"data": ["https://demoqa.com/books-3", 58, 0, 0.0, 818.8965517241381, 700, 1197, 735.5, 1033.3, 1051.1499999999996, 1197.0, 0.2584393825972267, 75.98975947870994, 0.12997683792731615], "isController": false}, {"data": ["https://demoqa.com/books-1", 58, 0, 0.0, 230.25862068965523, 142, 598, 150.0, 444.0, 474.19999999999965, 598.0, 0.25912175595198206, 0.4585240447119058, 0.12601819771883502], "isController": false}, {"data": ["https://demoqa.com/books-2", 58, 0, 0.0, 1128.1206896551723, 973, 1620, 1031.5, 1331.6000000000001, 1479.0999999999997, 1620.0, 0.25810700760525646, 232.2451391469341, 0.12955761905185725], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 17, 0, 0.0, 150.2941176470588, 144, 157, 150.0, 153.0, 157.0, 157.0, 0.08344049710903219, 0.062335918250400024, 0.029660489206726287], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 178, 8, 4.49438202247191, 204.55617977528092, 142, 992, 151.0, 331.5, 433.39999999999986, 578.8300000000041, 0.7403063537416663, 1.553594651338582, 0.35594994588069423], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 14, 0, 0.0, 215.42857142857142, 142, 457, 151.5, 456.5, 457.0, 457.0, 0.06444989711034284, 0.0499109066489276, 0.022909924363442174], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 18, 0, 0.0, 151.0, 148, 160, 151.0, 151.9, 160.0, 160.0, 0.10603266984371963, 0.08604799671887794, 0.03769130060850971], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=6fbea2fd-bcb7-488a-b39e-f48d84205081", 1, 0, 0.0, 241.0, 241, 241, 241.0, 241.0, 241.0, 241.0, 4.149377593360996, 0.7496434128630706, 2.8608013485477177], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 14, 0, 0.0, 406.21428571428567, 290, 900, 300.0, 745.5, 900.0, 900.0, 0.06409493375330776, 0.09933462877587834, 0.144151008236199], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/4f216465-acec-4f26-a00a-d9a4add84a39", 3, 0, 0.0, 371.6666666666667, 245, 576, 294.0, 576.0, 576.0, 576.0, 0.03348588012054917, 0.021528194413439, 0.021473692655430292], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 17, 0, 0.0, 517.6470588235294, 290, 1180, 303.0, 959.1999999999998, 1180.0, 1180.0, 0.10245037183458483, 7.359218311196018, 0.22887135284209384], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=bee4416e-b929-4deb-8d50-3a35cdc026de", 1, 0, 0.0, 552.0, 552, 552, 552.0, 552.0, 552.0, 552.0, 1.8115942028985508, 0.32728996829710144, 1.2490092844202898], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e5263e44-ddc8-4a6e-8e63-1b926c17b444", 1, 0, 0.0, 238.0, 238, 238, 238.0, 238.0, 238.0, 238.0, 4.201680672268908, 1.341747636554622, 2.5070575105042017], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/6341332f-5d3a-4466-a9d6-97c285d13dd0", 3, 0, 0.0, 792.0, 303, 1568, 505.0, 1568.0, 1568.0, 1568.0, 0.020356095972207142, 0.02806252162835197, 0.013053876648843773], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/6004dd0e-974b-4eba-8390-9f68c6742af7", 3, 0, 0.0, 359.0, 268, 460, 349.0, 460.0, 460.0, 460.0, 0.03431081019259802, 0.03441133014433414, 0.022002700546685575], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 14, 0, 0.0, 150.0, 143, 153, 150.0, 153.0, 153.0, 153.0, 0.0722785823072356, 0.059926285526213895, 0.025692777304525155], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=dd20c6d7-142a-4272-9355-080b058fe04e", 1, 0, 0.0, 461.0, 461, 461, 461.0, 461.0, 461.0, 461.0, 2.1691973969631237, 0.3918960140997831, 1.495559924078091], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 15, 0, 0.0, 188.33333333333334, 144, 440, 151.0, 430.4, 440.0, 440.0, 0.07672869755593521, 0.05956964312203955, 0.02727465420933635], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/b59872ab-08c0-4070-b041-8ff76809ff7d", 3, 0, 0.0, 1312.6666666666667, 900, 1688, 1350.0, 1688.0, 1688.0, 1688.0, 0.01899647931916618, 0.022453195445277473, 0.012181987063397582], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=94ef19b6-7873-4754-9350-5a547ab464c0", 1, 0, 0.0, 464.0, 464, 464, 464.0, 464.0, 464.0, 464.0, 2.155172413793103, 0.3893622036637931, 1.4858903556034482], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 17, 0, 0.0, 165.70588235294116, 141, 446, 149.0, 209.1999999999998, 446.0, 446.0, 0.0851643672287515, 0.06329109712996082, 0.0427485202691194], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 17, 0, 0.0, 220.58823529411768, 141, 473, 148.0, 464.2, 473.0, 473.0, 0.08516351394677782, 0.022787893380290157, 0.04856981654777172], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 17, 0, 0.0, 218.1764705882353, 142, 459, 148.0, 455.0, 459.0, 459.0, 0.08504039418723894, 0.022921043745779246, 0.04999445048898227], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 17, 0, 0.0, 269.70588235294116, 141, 463, 149.0, 453.4, 463.0, 463.0, 0.08503996878532911, 0.022920929086670736, 0.05007724724370454], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 8, 33.333333333333336, 0.5970149253731343], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 2, 8.333333333333334, 0.14925373134328357], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 2, 8.333333333333334, 0.14925373134328357], "isController": false}, {"data": ["401/Unauthorized", 12, 50.0, 0.8955223880597015], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1340, 24, "401/Unauthorized", 12, "406/Not Acceptable", 8, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 2, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 10, 4, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 2, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 24, 8, "406/Not Acceptable", 8, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 178, 8, "401/Unauthorized", 8, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
