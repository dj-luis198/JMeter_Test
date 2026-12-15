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

    var data = {"OkPercent": 97.75715390564578, "KoPercent": 2.2428460943542152};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.8017184401850628, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.4722222222222222, 500, 1500, "see books"], "isController": true}, {"data": [0.36666666666666664, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.36666666666666664, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.90625, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.8666666666666667, 500, 1500, "goToProfile"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/a4f78b64-7e14-484a-a4e9-4bf540b9ff47"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/027d055b-c485-4cc8-9bd4-647996722806"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [0.6875, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/126c7f87-3642-4e84-ba58-e5441cae641b"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [0.9583333333333334, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/fac7607c-586d-42d0-a505-2bec389ddbfd"], "isController": false}, {"data": [0.75, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.75, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.6333333333333333, 500, 1500, "deleteBooks"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/c88bb0d3-d325-495a-8189-221bd87408f8"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=4a6ecdac-8328-42d6-b884-d5f3bf42075b"], "isController": false}, {"data": [0.9583333333333334, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=35aa313d-a0ff-4436-8238-cccc909a704e"], "isController": false}, {"data": [0.8125, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.10416666666666667, 500, 1500, "login"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=c1fcb6bb-a83e-4706-aef6-b2abfa72d14a"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/13e5f748-ce22-4a27-a29e-3bb74af327d5"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=c0846351-ad64-4f3d-94a0-64c16bdcaf8c"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=03525993-9df0-49c1-a6da-da00b26fd34f"], "isController": false}, {"data": [0.7222222222222222, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [0.90625, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=87fea9ad-f558-4aa7-9e86-d557cd21f0d0"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/0f6ca5bb-d4fd-4f75-903a-0679a071b490"], "isController": false}, {"data": [0.38, 500, 1500, "register"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/ad520d16-4d93-4400-9db5-cf77de8d0413"], "isController": false}, {"data": [0.9736842105263158, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.49074074074074076, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.38, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=126c7f87-3642-4e84-ba58-e5441cae641b"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=a4f78b64-7e14-484a-a4e9-4bf540b9ff47"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=8c977cdc-b392-4595-b118-d3e15aaf07a1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [0.5666666666666667, 500, 1500, "deleteAccount"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.4375, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.34210526315789475, 500, 1500, "addBook"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=027d055b-c485-4cc8-9bd4-647996722806"], "isController": false}, {"data": [0.9907407407407407, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/4a6ecdac-8328-42d6-b884-d5f3bf42075b"], "isController": false}, {"data": [0.8518518518518519, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.8958333333333334, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=fac7607c-586d-42d0-a505-2bec389ddbfd"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/9e16be1a-399c-4b96-8880-bc3b72579da1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/03525993-9df0-49c1-a6da-da00b26fd34f"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/c0846351-ad64-4f3d-94a0-64c16bdcaf8c"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=13e5f748-ce22-4a27-a29e-3bb74af327d5"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/35aa313d-a0ff-4436-8238-cccc909a704e"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/8c977cdc-b392-4595-b118-d3e15aaf07a1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/c1fcb6bb-a83e-4706-aef6-b2abfa72d14a"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=0f6ca5bb-d4fd-4f75-903a-0679a071b490"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/87fea9ad-f558-4aa7-9e86-d557cd21f0d0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.9736842105263158, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1293, 29, 2.2428460943542152, 301.4601701469447, 79, 5969, 118.0, 712.6000000000001, 891.8999999999999, 1663.379999999996, 5.052814218220612, 723.2366112207744, 3.6880492627404777], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 54, 0, 0.0, 1238.6666666666665, 960, 2842, 1226.0, 1464.5, 1523.0, 2842.0, 0.24615945662579206, 296.2119685064047, 1.2103641251082646], "isController": true}, {"data": ["deleteBook", 15, 2, 13.333333333333334, 1096.4666666666667, 86, 2956, 933.0, 2929.0, 2956.0, 2956.0, 0.09241460890137514, 0.018103877485952977, 0.06222343002981911], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 15, 2, 13.333333333333334, 1096.4666666666667, 86, 2956, 933.0, 2929.0, 2956.0, 2956.0, 0.09197488472481115, 0.018017736206833123, 0.06192736053541646], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 16, 0, 0.0, 110.75, 79, 240, 81.0, 240.0, 240.0, 240.0, 0.08132767428266449, 0.04466469807100922, 0.045101516634050876], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 16, 0, 0.0, 101.625, 80, 239, 82.0, 239.0, 239.0, 239.0, 0.08132726089785297, 0.060439497600845805, 0.0408224727553676], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 16, 0, 0.0, 199.5, 79, 556, 82.5, 553.2, 556.0, 556.0, 0.08132850106489506, 4.501550403973914, 0.04658121667437593], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 16, 0, 0.0, 220.125, 79, 724, 81.0, 717.0, 724.0, 724.0, 0.08132808767167851, 13.738902170888101, 0.04650155794117946], "isController": false}, {"data": ["goToProfile", 15, 2, 13.333333333333334, 220.5333333333333, 80, 466, 186.0, 400.6, 466.0, 466.0, 0.09320822717951904, 0.1662577479338843, 0.06024552600509538], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/a4f78b64-7e14-484a-a4e9-4bf540b9ff47", 3, 0, 0.0, 722.6666666666667, 354, 1348, 466.0, 1348.0, 1348.0, 1348.0, 0.08453323565048325, 0.03742356786609936, 0.05420913874721745], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/027d055b-c485-4cc8-9bd4-647996722806", 3, 0, 0.0, 864.0, 267, 1968, 357.0, 1968.0, 1968.0, 1968.0, 0.1038961038961039, 0.047010281385281384, 0.06662608225108226], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 16, 0, 0.0, 127.37499999999997, 81, 643, 81.0, 371.40000000000026, 643.0, 643.0, 0.08747614908122707, 0.06500913032306035, 0.043908926394287805], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 8, 0, 0.0, 496.5, 394, 561, 552.5, 561.0, 561.0, 561.0, 0.042132760327792874, 12.388430475678863, 0.024028839874444374], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 16, 0, 0.0, 116.5625, 79, 240, 81.5, 239.3, 240.0, 240.0, 0.08747614908122707, 0.03161827117059489, 0.0494295769161377], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 8, 0, 0.0, 612.0, 549, 719, 554.5, 719.0, 719.0, 719.0, 0.04213520132725884, 37.913328220051085, 0.023989084349406158], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 8, 0, 0.0, 185.75, 80, 249, 240.0, 249.0, 249.0, 249.0, 0.04220455492659045, 0.07468227883494326, 0.023369123675172642], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/126c7f87-3642-4e84-ba58-e5441cae641b", 3, 0, 0.0, 258.6666666666667, 175, 409, 192.0, 409.0, 409.0, 409.0, 0.035326118954817895, 0.029449931850028848, 0.022653793730791422], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 12, 0, 0.0, 95.16666666666667, 80, 242, 82.0, 194.60000000000016, 242.0, 242.0, 0.06082632563373428, 0.04520393926491386, 0.03053196423412053], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 12, 0, 0.0, 133.91666666666666, 80, 241, 81.5, 240.7, 241.0, 241.0, 0.06082725060827251, 0.02388934826135442, 0.03426482981042173], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 12, 0, 0.0, 159.08333333333334, 79, 708, 81.0, 567.3000000000005, 708.0, 708.0, 0.06082755893937013, 4.576090722086486, 0.035324337613227966], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 12, 0, 0.0, 166.41666666666666, 79, 472, 82.5, 402.7000000000003, 472.0, 472.0, 0.06082694228030069, 1.505456921218972, 0.035383380812141055], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 8, 0, 0.0, 80.875, 80, 82, 81.0, 82.0, 82.0, 82.0, 0.04223954043380008, 0.03139090846691588, 0.023718491942807663], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/fac7607c-586d-42d0-a505-2bec389ddbfd", 3, 0, 0.0, 455.0, 182, 605, 578.0, 605.0, 605.0, 605.0, 0.031176929072486356, 0.02534140361132762, 0.019993017666926474], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 18, 0, 0.0, 398.8333333333333, 79, 807, 431.0, 736.8000000000001, 807.0, 807.0, 0.0948246797033041, 42.67448584774581, 0.05167204226019892], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 16, 0, 0.0, 126.5, 80, 553, 81.5, 335.30000000000024, 553.0, 553.0, 0.08747614908122707, 4.941553502941385, 0.05095656535835151], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 18, 0, 0.0, 364.33333333333326, 80, 659, 471.5, 644.6, 659.0, 659.0, 0.09482318110700795, 13.953360740964142, 0.051763826405095165], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 16, 0, 0.0, 156.31249999999997, 79, 557, 81.5, 336.5000000000002, 557.0, 557.0, 0.08747710560126841, 1.6296775477707006, 0.051042549410896365], "isController": false}, {"data": ["deleteBooks", 15, 2, 13.333333333333334, 591.7333333333335, 83, 1176, 495.0, 1150.2, 1176.0, 1176.0, 0.09209459957268105, 0.018041188158476388, 0.06261953111569538], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/c88bb0d3-d325-495a-8189-221bd87408f8", 1, 0, 0.0, 422.0, 422, 422, 422.0, 422.0, 422.0, 422.0, 2.3696682464454977, 0.7567202310426541, 1.4139329087677726], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=4a6ecdac-8328-42d6-b884-d5f3bf42075b", 1, 0, 0.0, 1133.0, 1133, 1133, 1133.0, 1133.0, 1133.0, 1133.0, 0.88261253309797, 0.15945636584289496, 0.6085199691085613], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 12, 0, 0.0, 308.75, 162, 792, 321.0, 699.3000000000003, 792.0, 792.0, 0.06080105388493401, 6.147977137853722, 0.13544661857472196], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=35aa313d-a0ff-4436-8238-cccc909a704e", 1, 0, 0.0, 176.0, 176, 176, 176.0, 176.0, 176.0, 176.0, 5.681818181818182, 1.0265003551136365, 3.9173473011363638], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 24, 0, 0.0, 638.5833333333335, 90, 4371, 368.5, 1863.0, 3988.25, 4371.0, 0.1037519291374324, 0.06373043303461423, 0.04691127264710078], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 18, 0, 0.0, 120.16666666666669, 80, 263, 82.0, 244.10000000000002, 263.0, 263.0, 0.09480669967344359, 0.07045693208153375, 0.04758851917202148], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 18, 0, 0.0, 143.16666666666669, 80, 246, 82.5, 243.3, 246.0, 246.0, 0.09482268158543523, 0.09658208681016499, 0.05009674876730514], "isController": false}, {"data": ["login", 24, 0, 0.0, 2532.3749999999995, 1227, 6566, 2033.0, 5467.0, 6375.0, 6566.0, 0.10519118497869878, 42.089862583057204, 0.21685409325198549], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=c1fcb6bb-a83e-4706-aef6-b2abfa72d14a", 1, 0, 0.0, 658.0, 658, 658, 658.0, 658.0, 658.0, 658.0, 1.5197568389057752, 0.2745654445288754, 1.0478011018237081], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 16, 0, 0.0, 83.5, 81, 86, 83.0, 86.0, 86.0, 86.0, 0.08841000138140627, 0.07157411244647051, 0.03142699267854676], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/13e5f748-ce22-4a27-a29e-3bb74af327d5", 3, 0, 0.0, 272.3333333333333, 185, 433, 199.0, 433.0, 433.0, 433.0, 0.02213042195337858, 0.026157409541900264, 0.014191709390675716], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=c0846351-ad64-4f3d-94a0-64c16bdcaf8c", 1, 0, 0.0, 1039.0, 1039, 1039, 1039.0, 1039.0, 1039.0, 1039.0, 0.9624639076034649, 0.17388263955726663, 0.6635737487969202], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=03525993-9df0-49c1-a6da-da00b26fd34f", 1, 0, 0.0, 425.0, 425, 425, 425.0, 425.0, 425.0, 425.0, 2.352941176470588, 0.4250919117647059, 1.6222426470588236], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 18, 0, 0.0, 542.5555555555557, 164, 891, 637.5, 849.6, 891.0, 891.0, 0.09476527168676918, 56.75953916931658, 0.20100602549185806], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 12, 4, 33.333333333333336, 524.9166666666665, 80, 801, 635.0, 798.0, 801.0, 801.0, 0.06317185904252519, 50.38930480685204, 0.10891593470661935], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 16, 0, 0.0, 362.81249999999994, 163, 809, 320.5, 799.2, 809.0, 809.0, 0.08129337763822414, 18.33770503555315, 0.17893077297300042], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=87fea9ad-f558-4aa7-9e86-d557cd21f0d0", 1, 0, 0.0, 391.0, 391, 391, 391.0, 391.0, 391.0, 391.0, 2.557544757033248, 0.46205642583120204, 1.7633072250639386], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/0f6ca5bb-d4fd-4f75-903a-0679a071b490", 3, 0, 0.0, 429.0, 326, 602, 359.0, 602.0, 602.0, 602.0, 0.03775294472968892, 0.03147307664476996, 0.024210058957515355], "isController": false}, {"data": ["register", 25, 8, 32.0, 780.2000000000003, 131, 3317, 660.0, 1359.4000000000008, 2794.699999999999, 3317.0, 0.10359774239799767, 0.03242285594112333, 0.0467403876834716], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 15, 0, 0.0, 93.26666666666667, 82, 232, 83.0, 145.00000000000006, 232.0, 232.0, 0.07129074265942986, 0.05534779337328783, 0.025341631179719208], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 16, 0, 0.0, 295.125, 163, 818, 166.0, 692.7000000000002, 818.0, 818.0, 0.08743694976200754, 6.664852677278415, 0.19524952661088918], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/ad520d16-4d93-4400-9db5-cf77de8d0413", 1, 0, 0.0, 545.0, 545, 545, 545.0, 545.0, 545.0, 545.0, 1.834862385321101, 0.5859375, 1.094825114678899], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 19, 0, 0.0, 270.84210526315786, 162, 794, 166.0, 494.0, 794.0, 794.0, 0.11442956860052637, 7.373143624917942, 0.2558138407833005], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 9, 0, 0.0, 81.66666666666667, 81, 83, 81.0, 83.0, 83.0, 83.0, 0.05333364938458895, 0.03963565154460175, 0.02677099197624875], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 9, 0, 0.0, 134.33333333333334, 80, 243, 81.0, 243.0, 243.0, 243.0, 0.05328312878532228, 0.014257399694510063, 0.030388034385379112], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 9, 0, 0.0, 103.0, 79, 239, 81.0, 239.0, 239.0, 239.0, 0.053333965439590396, 0.0143751703723896, 0.031354538276009196], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 9, 0, 0.0, 142.88888888888889, 79, 321, 82.0, 321.0, 321.0, 321.0, 0.053334597560831074, 0.01437534074881775, 0.03140699446209095], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, 100.0, 85.5, 83, 88, 85.5, 88.0, 88.0, 88.0, 0.01525169103124309, 0.004498057315854895, 0.009428047287868042], "isController": false}, {"data": ["https://demoqa.com/books", 54, 0, 0.0, 789.1296296296296, 633, 2192, 644.5, 1046.5, 1139.5, 2192.0, 0.23988698657521346, 286.9882341541318, 0.47368309263191566], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 25, 8, 32.0, 780.2000000000003, 131, 3317, 660.0, 1359.4000000000008, 2794.699999999999, 3317.0, 0.09915323140381145, 0.031031862890911616, 0.04473514932476649], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 6, 0, 0.0, 82.33333333333333, 80, 88, 82.0, 88.0, 88.0, 88.0, 0.05883795047805834, 0.015858666339789166, 0.0346477384162785], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 6, 0, 0.0, 81.5, 80, 83, 82.0, 83.0, 83.0, 83.0, 0.058837373499646975, 0.015858510826076724, 0.0345899402800659], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=126c7f87-3642-4e84-ba58-e5441cae641b", 1, 0, 0.0, 680.0, 680, 680, 680.0, 680.0, 680.0, 680.0, 1.4705882352941175, 0.2656824448529412, 1.0139016544117647], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 15, 0, 0.0, 113.39999999999999, 80, 240, 82.0, 239.4, 240.0, 240.0, 0.07077775313663409, 0.019076816275108408, 0.04160957752759153], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 15, 0, 0.0, 103.66666666666666, 80, 240, 81.0, 239.4, 240.0, 240.0, 0.07077808710423253, 0.019076906289812675, 0.04167889308969943], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 15, 0, 0.0, 92.33333333333333, 80, 240, 81.0, 147.60000000000005, 240.0, 240.0, 0.07077641729775638, 0.05259848980819591, 0.035526443838912874], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 6, 0, 0.0, 81.66666666666667, 80, 86, 81.0, 86.0, 86.0, 86.0, 0.058837373499646975, 0.015743594080960228, 0.03355568957401742], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=a4f78b64-7e14-484a-a4e9-4bf540b9ff47", 1, 0, 0.0, 180.0, 180, 180, 180.0, 180.0, 180.0, 180.0, 5.555555555555555, 1.0036892361111112, 3.830295138888889], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 15, 0, 0.0, 91.4, 79, 239, 80.0, 147.20000000000005, 239.0, 239.0, 0.07077808710423253, 0.01893866783843722, 0.040365627801632616], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=8c977cdc-b392-4595-b118-d3e15aaf07a1", 1, 0, 0.0, 1176.0, 1176, 1176, 1176.0, 1176.0, 1176.0, 1176.0, 0.8503401360544217, 0.15362590348639457, 0.5862696641156463], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 6, 0, 0.0, 83.16666666666667, 81, 86, 83.0, 86.0, 86.0, 86.0, 0.05883679653255146, 0.043725392735616854, 0.02953331388450337], "isController": false}, {"data": ["deleteAccount", 15, 2, 13.333333333333334, 673.9333333333334, 80, 1968, 602.0, 1596.0000000000002, 1968.0, 1968.0, 0.09542106133665823, 0.018344947534319773, 0.06493726264010992], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 6, 0, 0.0, 179.5, 82, 322, 153.5, 322.0, 322.0, 322.0, 0.05922591726139358, 0.046617274719417214, 0.021052962776511], "isController": false}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 24, 0, 0.0, 1234.375, 770, 5969, 964.5, 1745.0, 4934.5, 5969.0, 0.10649485496731939, 0.055119407356132105, 0.04898347332969476], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 6, 0, 0.0, 166.16666666666666, 163, 174, 165.0, 174.0, 174.0, 174.0, 0.05879009974720257, 0.0911131721668071, 0.1322203122244214], "isController": false}, {"data": ["addBook", 57, 13, 22.80701754385965, 926.8771929824559, 410, 2692, 708.0, 1573.4000000000015, 2540.0, 2692.0, 0.25968227645684033, 82.82549479154802, 0.9422069192228666], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=027d055b-c485-4cc8-9bd4-647996722806", 1, 0, 0.0, 752.0, 752, 752, 752.0, 752.0, 752.0, 752.0, 1.3297872340425532, 0.24024476396276595, 0.9168259640957447], "isController": false}, {"data": ["https://demoqa.com/books-0", 54, 0, 0.0, 162.51851851851853, 81, 717, 83.0, 324.5, 329.5, 717.0, 0.2406502905629434, 0.17884264757656246, 0.11632997444204785], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/4a6ecdac-8328-42d6-b884-d5f3bf42075b", 3, 0, 0.0, 1671.0, 178, 4051, 784.0, 4051.0, 4051.0, 4051.0, 0.018795108259823577, 0.025910574049594022, 0.012052852627556133], "isController": false}, {"data": ["https://demoqa.com/books-3", 54, 0, 0.0, 463.8888888888888, 393, 782, 400.0, 598.5, 642.0, 782.0, 0.24060632794642497, 70.74624929823155, 0.12100806532461804], "isController": false}, {"data": ["https://demoqa.com/books-1", 54, 0, 0.0, 135.66666666666666, 80, 415, 84.0, 243.5, 265.75, 415.0, 0.24077475967111953, 0.42605846144928566, 0.11709553741818117], "isController": false}, {"data": ["https://demoqa.com/books-2", 54, 0, 0.0, 621.9814814814814, 551, 1475, 558.5, 724.5, 830.25, 1475.0, 0.2402669632925473, 216.19263591490545, 0.12060275305895439], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 19, 0, 0.0, 98.63157894736842, 82, 242, 83.0, 213.0, 242.0, 242.0, 0.11132399383616624, 0.08316685086393279, 0.03957220093394972], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 168, 13, 7.738095238095238, 183.0833333333333, 81, 1732, 85.0, 334.2, 408.14999999999975, 1637.4700000000003, 0.7336885317494978, 1.6419325991898857, 0.3513031978775439], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 9, 0, 0.0, 83.55555555555557, 82, 87, 84.0, 87.0, 87.0, 87.0, 0.05316226896563945, 0.04116960868139852, 0.01889752529637965], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=fac7607c-586d-42d0-a505-2bec389ddbfd", 1, 0, 0.0, 1108.0, 1108, 1108, 1108.0, 1108.0, 1108.0, 1108.0, 0.9025270758122744, 0.16305420803249096, 0.6222501128158844], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 16, 0, 0.0, 97.56250000000003, 82, 263, 84.0, 154.5000000000001, 263.0, 263.0, 0.07931354130004808, 0.06436479767611324, 0.028193485384001467], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/9e16be1a-399c-4b96-8880-bc3b72579da1", 1, 0, 0.0, 269.0, 269, 269, 269.0, 269.0, 269.0, 269.0, 3.717472118959108, 1.1871224442379182, 2.218140102230483], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/03525993-9df0-49c1-a6da-da00b26fd34f", 3, 0, 0.0, 281.3333333333333, 177, 392, 275.0, 392.0, 392.0, 392.0, 0.032683298834295674, 0.027246721456585684, 0.02095901650506591], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 9, 0, 0.0, 247.77777777777777, 163, 404, 200.0, 404.0, 404.0, 404.0, 0.05325695890929748, 0.08253788455962413, 0.11977614879698448], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 15, 0, 0.0, 207.53333333333333, 161, 481, 166.0, 386.20000000000005, 481.0, 481.0, 0.07074871001518739, 0.10964668241611561, 0.1591155069970474], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/c0846351-ad64-4f3d-94a0-64c16bdcaf8c", 3, 0, 0.0, 629.3333333333334, 186, 1297, 405.0, 1297.0, 1297.0, 1297.0, 0.04938352894697855, 0.03174885080412846, 0.03166847396664966], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=13e5f748-ce22-4a27-a29e-3bb74af327d5", 1, 0, 0.0, 492.0, 492, 492, 492.0, 492.0, 492.0, 492.0, 2.032520325203252, 0.36720337906504064, 1.4013274898373984], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/35aa313d-a0ff-4436-8238-cccc909a704e", 3, 0, 0.0, 342.66666666666663, 183, 604, 241.0, 604.0, 604.0, 604.0, 0.0808124343398971, 0.03745993050130647, 0.05182307801093662], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8c977cdc-b392-4595-b118-d3e15aaf07a1", 3, 0, 0.0, 598.0, 219, 894, 681.0, 894.0, 894.0, 894.0, 0.047716753352101925, 0.030677274697396256, 0.03059961071082057], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 12, 0, 0.0, 110.75, 81, 256, 83.0, 250.9, 256.0, 256.0, 0.06385662060121007, 0.05294362391643297, 0.022699033104336398], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/c1fcb6bb-a83e-4706-aef6-b2abfa72d14a", 3, 0, 0.0, 300.6666666666667, 195, 499, 208.0, 499.0, 499.0, 499.0, 0.020207463289775025, 0.0278576194766267, 0.012958562070591404], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=0f6ca5bb-d4fd-4f75-903a-0679a071b490", 1, 0, 0.0, 495.0, 495, 495, 495.0, 495.0, 495.0, 495.0, 2.0202020202020203, 0.36497790404040403, 1.392834595959596], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 18, 0, 0.0, 85.3888888888889, 82, 105, 84.0, 89.70000000000002, 105.0, 105.0, 0.09148247348278858, 0.07102399064337592, 0.03251916049583501], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/87fea9ad-f558-4aa7-9e86-d557cd21f0d0", 3, 0, 0.0, 411.33333333333337, 209, 807, 218.0, 807.0, 807.0, 807.0, 0.02278509854555121, 0.02300019224926898, 0.014611537804276004], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 19, 0, 0.0, 91.21052631578948, 80, 255, 82.0, 92.0, 255.0, 255.0, 0.11448748772272335, 0.08508298648143797, 0.05746735223582013], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 19, 0, 0.0, 136.68421052631575, 79, 346, 82.0, 241.0, 346.0, 346.0, 0.11448610801463012, 0.039684123789610684, 0.0647868035177363], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 19, 0, 0.0, 144.89473684210526, 79, 712, 81.0, 347.0, 712.0, 712.0, 0.11448679786451994, 5.451097990530736, 0.0667878883512696], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 19, 0, 0.0, 126.8421052631579, 80, 478, 81.0, 240.0, 478.0, 478.0, 0.11448679786451994, 1.8009663024680944, 0.06689969186480917], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 8, 27.586206896551722, 0.6187161639597835], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 2, 6.896551724137931, 0.15467904098994587], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 2, 6.896551724137931, 0.15467904098994587], "isController": false}, {"data": ["401/Unauthorized", 17, 58.62068965517241, 1.3147718484145399], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1293, 29, "401/Unauthorized", 17, "406/Not Acceptable", 8, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 2, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 15, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 12, 4, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 2, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 25, 8, "406/Not Acceptable", 8, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 168, 13, "401/Unauthorized", 13, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
